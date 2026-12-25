export async function loadInstitutionPdfLogo(path: string | null): Promise<string | undefined> {
  if (!path) {
    return undefined;
  }

  const url = new URL(path, window.location.origin);

  url.searchParams.set("format", "png");

  try {
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok || response.headers.get("content-type")?.split(";")[0].trim() !== "image/png") {
      return undefined;
    }

    const blob = await response.blob();

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}
