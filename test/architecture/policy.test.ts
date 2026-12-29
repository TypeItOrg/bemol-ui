import fs from "node:fs";
import path from "node:path";

import ts from "typescript";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");

const SERVER_FETCH_ALLOWLIST = new Set([
  "src/common/services/api-readiness.service.ts",
  "src/common/services/auth-proxy/auth-proxy.service.ts",
  "src/common/services/institutional-host/institutional-host.service.ts",
  "src/common/services/presigned-download.service.ts",
  "src/common/services/public-api-fetch.service.ts",
]);

const LEGACY_API_ROUTES = new Set([
  "src/app/api/cities/route.ts",
  "src/app/api/countries/[countryId]/provinces/route.ts",
  "src/app/api/countries/route.ts",
  "src/app/api/course-enrollment-options/route.ts",
  "src/app/api/courses/[courseId]/enrollment-options/route.ts",
  "src/app/api/courses/[courseId]/waitlist/route.ts",
  "src/app/api/enrollment-applications/[applicationId]/attachments/[attachmentId]/content/route.ts",
  "src/app/api/enrollment-applications/[applicationId]/courses/route.ts",
  "src/app/api/enrollment-applications/[applicationId]/documents/route.ts",
  "src/app/api/enrollment-applications/[applicationId]/route.ts",
  "src/app/api/enrollment-period-curriculum/route.ts",
  "src/app/api/enrollment-period-options/route.ts",
  "src/app/api/health/route.ts",
  "src/app/api/provinces/[provinceId]/cities/route.ts",
  "src/app/api/role-training-path-options/route.ts",
  "src/app/api/students/route.ts",
]);

const STATELESS_POST_PREVIEW_ROUTES = new Set([
  "src/app/api/admin/institutions/[institutionId]/enrollment-forms/preview-pdf/route.ts",
  "src/app/api/admin/institutions/[institutionId]/enrollment-pdf-settings/preview/route.ts",
  "src/app/api/institutional/institutions/[institutionId]/enrollment-forms/preview-pdf/route.ts",
  "src/app/api/institutional/institutions/[institutionId]/enrollment-pdf-settings/preview/route.ts",
]);

// The landing is a separate site: it cannot call Server Actions, so its contact form posts here.
const PUBLIC_FORM_ROUTES = new Set(["src/app/api/public/contact/route.ts"]);

const SAFE_REDIRECT_HELPERS = new Set(["getSafeReturnTo", "appendReturnTo", "getSafeNextPath"]);

function walkFiles(dir: string): string[] {
  const results: string[] = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }

  return results.sort();
}

function rel(filePath: string): string {
  return path.relative(ROOT, filePath).split(path.sep).join("/");
}

const sourceFileCache = new Map<string, ts.SourceFile>();

function parseSource(filePath: string): ts.SourceFile {
  const cached = sourceFileCache.get(filePath);

  if (cached) {
    return cached;
  }

  const kind = filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(filePath, fs.readFileSync(filePath, "utf8"), ts.ScriptTarget.Latest, true, kind);

  sourceFileCache.set(filePath, sourceFile);

  return sourceFile;
}

function hasDirective(sf: ts.SourceFile, directive: string): boolean {
  for (const stmt of sf.statements) {
    if (ts.isExpressionStatement(stmt) && ts.isStringLiteral(stmt.expression)) {
      if (stmt.expression.text === directive) {
        return true;
      }

      continue;
    }

    break;
  }

  return false;
}

function hasServerOnlyImport(sf: ts.SourceFile): boolean {
  return sf.statements.some(
    (stmt) => ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier) && stmt.moduleSpecifier.text === "server-only",
  );
}

function isSafeInternalExpr(expr: ts.Expression, safeVars: Set<string>): boolean {
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
    return expr.text.startsWith("/") && !expr.text.startsWith("//");
  }

  if (ts.isTemplateExpression(expr)) {
    const head = expr.head.text;

    if (head.startsWith("/") && !head.startsWith("//")) {
      return true;
    }

    if (head === "" && expr.templateSpans.length > 0) {
      return isSafeInternalExpr(expr.templateSpans[0].expression, safeVars);
    }

    return false;
  }

  if (ts.isCallExpression(expr) && ts.isIdentifier(expr.expression)) {
    return SAFE_REDIRECT_HELPERS.has(expr.expression.text);
  }

  if (ts.isIdentifier(expr)) {
    return expr.text === "undefined" || safeVars.has(expr.text) || /^[A-Z0-9_]+_PATH$/.test(expr.text);
  }

  if (ts.isConditionalExpression(expr)) {
    return isSafeInternalExpr(expr.whenTrue, safeVars) && isSafeInternalExpr(expr.whenFalse, safeVars);
  }

  if (ts.isBinaryExpression(expr) && expr.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) {
    return isSafeInternalExpr(expr.left, safeVars) && isSafeInternalExpr(expr.right, safeVars);
  }

  return false;
}

describe("frontend architecture policies", () => {
  const allSrcFiles = walkFiles(SRC_DIR);
  const nonTestTsFiles = allSrcFiles.filter((f) => /\.(ts|tsx|mts)$/.test(f) && !/\.test\.(ts|tsx)$/.test(f));

  it("keeps exactly one top-level type declaration per *.types.ts file with no barrels", () => {
    const violations: string[] = [];

    for (const file of allSrcFiles) {
      const r = rel(file);

      if (/\/types\/index\.tsx?$/.test(r)) {
        violations.push(`${r}: barrel file forbidden inside types/`);
        continue;
      }

      if (!r.endsWith(".types.ts")) {
        continue;
      }

      const sf = parseSource(file);
      let typeDeclCount = 0;

      for (const stmt of sf.statements) {
        if (ts.isTypeAliasDeclaration(stmt) || ts.isInterfaceDeclaration(stmt) || ts.isEnumDeclaration(stmt)) {
          typeDeclCount += 1;
        }

        if (ts.isExportDeclaration(stmt) && stmt.moduleSpecifier) {
          violations.push(`${r}: re-export barrel forbidden in *.types.ts`);
        }
      }

      if (typeDeclCount !== 1) {
        violations.push(`${r}: expected 1 top-level type/interface/enum declaration, found ${typeDeclCount}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("enforces /api/(admin|institutional|public)/* namespaces, GET-only route handlers, and proxy coverage", () => {
    const apiDir = path.join(SRC_DIR, "app", "api");
    const routeFiles = walkFiles(apiDir).filter((f) => f.endsWith("/route.ts"));
    const routeSet = new Set(routeFiles.map(rel));
    const violations: string[] = [];

    for (const legacy of LEGACY_API_ROUTES) {
      if (!routeSet.has(legacy)) {
        violations.push(`Stale LEGACY_API_ROUTES entry: ${legacy}`);
      }
    }

    for (const allowedPost of STATELESS_POST_PREVIEW_ROUTES) {
      if (!routeSet.has(allowedPost)) {
        violations.push(`Stale STATELESS_POST_PREVIEW_ROUTES entry: ${allowedPost}`);
      }
    }

    for (const publicForm of PUBLIC_FORM_ROUTES) {
      if (!routeSet.has(publicForm)) {
        violations.push(`Stale PUBLIC_FORM_ROUTES entry: ${publicForm}`);
      }
    }

    for (const file of routeFiles) {
      const r = rel(file);
      const isNamespaced = /^src\/app\/api\/(admin|institutional|public)\//.test(r);

      if (!isNamespaced && !LEGACY_API_ROUTES.has(r)) {
        violations.push(`${r}: new API Route Handlers must live under /api/admin/, /api/institutional/, or /api/public/`);
      }

      const sf = parseSource(file);

      for (const stmt of sf.statements) {
        if (!ts.isFunctionDeclaration(stmt) || !stmt.name) {
          continue;
        }

        const isExported = stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);

        if (!isExported) {
          continue;
        }

        const method = stmt.name.text;

        if (method === "PUT" || method === "PATCH" || method === "DELETE") {
          violations.push(`${r}: mutating HTTP ${method} Route Handler forbidden (use Server Actions)`);
        }

        if (method === "POST" && !STATELESS_POST_PREVIEW_ROUTES.has(r) && !PUBLIC_FORM_ROUTES.has(r)) {
          violations.push(`${r}: POST Route Handler forbidden outside stateless preview allowlist (use Server Actions)`);
        }
      }
    }

    const proxyText = fs.readFileSync(path.join(SRC_DIR, "proxy.ts"), "utf8");

    expect(proxyText).toContain('"/api/:path*"');
    expect(violations).toEqual([]);
  });

  it("forbids raw global fetch() in server-side files outside the shared transport layer", () => {
    const violations: string[] = [];
    const seenAllowlisted = new Set<string>();

    for (const file of nonTestTsFiles) {
      const r = rel(file);
      const sf = parseSource(file);
      const isServerFile =
        r.startsWith("src/app/api/") || r.startsWith("src/common/services/auth-proxy/") || hasDirective(sf, "use server") || hasServerOnlyImport(sf);

      if (!isServerFile) {
        continue;
      }

      let hasRawFetch = false;

      const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "fetch") {
          hasRawFetch = true;
        }

        ts.forEachChild(node, visit);
      };

      visit(sf);

      if (hasRawFetch) {
        if (SERVER_FETCH_ALLOWLIST.has(r)) {
          seenAllowlisted.add(r);
        } else {
          violations.push(`${r}: use authenticatedApiFetch or publicApiFetch instead of raw fetch()`);
        }
      }
    }

    for (const entry of SERVER_FETCH_ALLOWLIST) {
      if (!seenAllowlisted.has(entry)) {
        violations.push(`Stale SERVER_FETCH_ALLOWLIST entry: ${entry}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("requires Server Action redirect() targets to be internal paths or sanitized with getSafeReturnTo", () => {
    const violations: string[] = [];

    for (const file of nonTestTsFiles) {
      const r = rel(file);
      const sf = parseSource(file);

      if (!hasDirective(sf, "use server")) {
        continue;
      }

      const safeVars = new Set<string>();

      const collectSafe = (node: ts.Node) => {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
          if (isSafeInternalExpr(node.initializer, safeVars)) {
            safeVars.add(node.name.text);
          }
        }

        ts.forEachChild(node, collectSafe);
      };

      collectSafe(sf);

      const checkRedirects = (node: ts.Node) => {
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "redirect" && node.arguments.length > 0) {
          if (!isSafeInternalExpr(node.arguments[0], safeVars)) {
            const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));

            violations.push(`${r}:${line + 1}: redirect() argument must be a literal /... path or sanitized via getSafeReturnTo()`);
          }
        }

        ts.forEachChild(node, checkRedirects);
      };

      checkRedirects(sf);
    }

    expect(violations).toEqual([]);
  });

  it("keeps image/avif disabled in next.config.ts due to Cloudflare non-Enterprise Vary: Accept handling", () => {
    const sf = parseSource(path.join(ROOT, "next.config.ts"));
    let hasAvifLiteral = false;

    const visit = (node: ts.Node) => {
      if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && node.text === "image/avif") {
        hasAvifLiteral = true;
      }

      ts.forEachChild(node, visit);
    };

    visit(sf);
    expect(hasAvifLiteral).toBe(false);
  });
});
