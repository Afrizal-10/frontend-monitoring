const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getHistory() {
  const response = await fetch(`${API_URL}/history`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Gagal mengambil history");
  }

  const json = await response.json();

  return json.data;
}

export async function getRacks() {
  const res = await fetch(`${API_URL}/history/racks`, {
    cache: "no-store",
  });

  const json = await res.json();

  return json.data;
}
