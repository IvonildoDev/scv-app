import * as SQLite from 'expo-sqlite';

export interface Visitor {
  id?: number;
  nome: string;
  cidade: string;
  evangelico: string;
  igreja?: string;
  possuiCargo: string;
  cargo?: string;
  primeiraVez: string;
  dataCadastro: string;
}

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async (): Promise<void> => {
  try {
    db = await SQLite.openDatabaseAsync('visitors.db');

    // Create table only if it doesn't exist - preserves existing data
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS visitors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        cidade TEXT NOT NULL,
        evangelico TEXT NOT NULL,
        igreja TEXT,
        possuiCargo TEXT NOT NULL,
        cargo TEXT,
        primeiraVez TEXT NOT NULL,
        dataCadastro TEXT NOT NULL
      );
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const insertVisitor = async (visitor: Omit<Visitor, 'id'>): Promise<number> => {
  if (!db) {
    await initDatabase();
  }

  try {
    console.log('Inserindo visitante no banco:', visitor);
    const result = await db!.runAsync(
      `INSERT INTO visitors (nome, cidade, evangelico, igreja, possuiCargo, cargo, primeiraVez, dataCadastro) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        visitor.nome,
        visitor.cidade,
        visitor.evangelico,
        visitor.igreja || null,
        visitor.possuiCargo,
        visitor.cargo || null,
        visitor.primeiraVez,
        visitor.dataCadastro
      ]
    );

    console.log('Visitante inserido com sucesso! ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error inserting visitor:', error);
    throw error;
  }
};

export const getAllVisitors = async (): Promise<Visitor[]> => {
  if (!db) {
    await initDatabase();
  }

  try {
    const result = await db!.getAllAsync<Visitor>('SELECT * FROM visitors ORDER BY dataCadastro DESC');
    return result;
  } catch (error) {
    console.error('Error getting all visitors:', error);
    throw error;
  }
};

export const getVisitorById = async (id: number): Promise<Visitor | null> => {
  if (!db) {
    await initDatabase();
  }

  try {
    const result = await db!.getFirstAsync<Visitor>('SELECT * FROM visitors WHERE id = ?', [id]);
    return result || null;
  } catch (error) {
    console.error('Error getting visitor by id:', error);
    throw error;
  }
};

export const deleteVisitor = async (id: number): Promise<void> => {
  if (!db) {
    await initDatabase();
  }

  try {
    await db!.runAsync('DELETE FROM visitors WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting visitor:', error);
    throw error;
  }
};

export const updateVisitor = async (id: number, visitor: Omit<Visitor, 'id'>): Promise<void> => {
  if (!db) {
    await initDatabase();
  }

  try {
    console.log('Atualizando visitante ID:', id, 'com dados:', visitor);
    await db!.runAsync(
      `UPDATE visitors 
       SET nome = ?, cidade = ?, evangelico = ?, igreja = ?, possuiCargo = ?, cargo = ?, primeiraVez = ?, dataCadastro = ?
       WHERE id = ?`,
      [
        visitor.nome,
        visitor.cidade,
        visitor.evangelico,
        visitor.igreja || null,
        visitor.possuiCargo,
        visitor.cargo || null,
        visitor.primeiraVez,
        visitor.dataCadastro,
        id
      ]
    );
    console.log('Visitante atualizado com sucesso!');
  } catch (error) {
    console.error('Error updating visitor:', error);
    throw error;
  }
};
