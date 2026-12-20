import * as SQLite from "expo-sqlite";

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

// Åpner databasen én gang slik at alle funksjonene kan bruke den
const getDb = async () => {
  return await SQLite.openDatabaseAsync("little_lemon");
};

// 1. Opprett tabellen
export async function createTable() {
  const db = await getDb();
  await db.execAsync(
    "CREATE TABLE IF NOT EXISTS menu (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, price REAL, description TEXT, image TEXT, category TEXT);",
  );
}

// 2. Hent alle menyelementer
export async function getMenuItems(): Promise<MenuItem[]> {
  const db = await getDb();
  const items = await db.getAllAsync<any>("SELECT * FROM menu;");
  return items.map((item) => ({ ...item, id: String(item.id) }));
}

// 3. Lagre menyelementer fra API-et
export async function saveMenuItems(menuItems: Omit<MenuItem, "id">[]) {
  const db = await getDb();
  for (const item of menuItems) {
    await db.runAsync(
      "INSERT INTO menu (name, price, description, image, category) VALUES (?, ?, ?, ?, ?);",
      [
        item.name,
        item.price,
        item.description,
        item.image,
        item.category ?? "",
      ],
    );
  }
}

// 4. Filtrer på søketekst OG valgte kategorier
export async function filterByQueryAndCategories(
  query: string,
  activeCategories: string[],
): Promise<MenuItem[]> {
  const db = await getDb();
  const lowerCategories = activeCategories.map((cat) => cat.toLowerCase());
  const placeholders = lowerCategories.map(() => "?").join(", ");

  const sql = `SELECT * FROM menu WHERE name LIKE ? AND LOWER(category) IN (${placeholders});`;
  const params = [`%${query}%`, ...lowerCategories];

  const items = await db.getAllAsync<any>(sql, params);
  return items.map((item) => ({ ...item, id: String(item.id) }));
}
