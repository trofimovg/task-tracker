import { Board, GetBoardResponse, GetBoardResponseColumn } from '../types/boards';
import { sqliteAll, sqliteRun, sqliteGet } from './db-connection';

type OneBoardDatabaseResult = {
  boardId: string;
  boardName: string;
  columnId: string | null;
  columnName: string | null;
  cardId: string | null;
  cardText: string | null;
};

export const createBoard = async (board: Board): Promise<void> => {
  await sqliteRun(
    `
        INSERT INTO boards (id, name)
         VALUES (?, ?)
         `,
    [board.id, board.name],
  );
};
export const updateBoard = async (board: Board): Promise<void> => {
  await sqliteRun(
    `
        UPDATE boards SET name = ?
        WHERE id = ?
         `,
    [board.name, board.id],
  );
};
export const deleteBoard = async (id: string): Promise<void> => {
  await sqliteRun(
    `
        DELETE FROM boards
        WHERE id = ?
         `,
    [id],
  );
};
export const getOneBoard = async (
  id: string,
): Promise<GetBoardResponse | null> => {
  const data = await sqliteAll(
    `
        SELECT 
        boards.id AS "boardId",
        boards.name AS "boardName",
        columns.id AS "columnId",
        columns.name AS "columnName",
        cards.id As "cardId",
        cards.text AS "cardText"
         FROM boards
        LEFT JOIN columns ON boards.id = columns.board_id
        LEFT JOIN cards ON columns.id = cards.column_id
        WHERE boards.id = ?;
        ORDER BY columns.name ASC NULLS LAST
         THEN BY columns.id ASC THEN BY cards.text ASC NULLS LAST;

    `,
    [id],
  );

  if (!isOneBoardResult(data) || !data.length) { 
    return null;
  }

  return mapOneBoardResult(data);   
};

const mapOneBoardResult = (data: OneBoardDatabaseResult[]): GetBoardResponse => {
    const columns: GetBoardResponseColumn[] = [];
    let column: GetBoardResponseColumn | undefined;
for (const row of data) {
    if(!row.columnId) break;
if (!column && row.columnId) {
column= {
    id: row.columnId,
    name: row.columnName!,
    cards: [],
}
}

if (column && column.id !== row.columnId) {
    columns.push(column);
    column = {
        id: row.columnId,
        name: row.columnName!,
        cards: [],
    }
}
 if (!row.cardId) {
    continue;
}

    if (column) {
        column.cards.push({
            id: row.cardId,
            text: row.cardText!,
        });
    }
}

if (column) {
    columns.push(column);
}


return {
    id: data[0].boardId,
    name: data[0].boardName,
    column: columns,
}
}


export const getManyBoards = async (): Promise<GetBoardResponse[]> => {
  const data = await sqliteAll(`
        SELECT 
        boards.id AS "boardId",
        boards.name AS "boardName",
        columns.id AS "columnId",
        columns.name AS "columnName",
        cards.id As "cardId",
        cards.text AS "cardText"
         FROM boards
        LEFT JOIN columns ON boards.id = columns.board_id
        LEFT JOIN cards ON columns.id = cards.column_id
        ORDER BY boards.id ASC, columns.name ASC NULLS LAST, cards.text ASC NULLS LAST;
    `);
  if (!Array.isArray(data)) {
    console.error(`Unknown data format on GetMany: ${data}`);
    throw new Error('Unknown data format on getmany');
  }
  
  const boardsMap = new Map<string, GetBoardResponse>();
  
  for (const row of data) {
    if (!boardsMap.has(row.boardId)) {
      boardsMap.set(row.boardId, {
        id: row.boardId,
        name: row.boardName,
        column: [],
      });
    }
    
    const board = boardsMap.get(row.boardId)!;
    
    if (row.columnId) {
      const existingColumn = board.column.find(c => c.id === row.columnId);
      
      if (!existingColumn) {
        board.column.push({
          id: row.columnId,
          name: row.columnName!,
          cards: [],
        });
      }
      
      if (row.cardId) {
        const column = board.column.find(c => c.id === row.columnId)!;
        if (!column.cards.find(c => c.id === row.cardId)) {
          column.cards.push({
            id: row.cardId,
            text: row.cardText!,
          });
        }
      }
    }
  }
  
  return Array.from(boardsMap.values());
};

const isBoard = (data: unknown): data is Board => {
  const board = data as Board;
  return Boolean(board && typeof board === 'object' && board.id && board.name);
};
const isOneBoardResult = (data: unknown): data is OneBoardDatabaseResult[] => {
if (!Array.isArray(data)) {
    console.error(`Unknown data format on get board: ${data}`);
    throw new Error('Unknown data format on get board');
};
if (!Array.isArray(data)) {
  console.error(`Unknown data format on get board: ${data}`);
  throw new Error('Unknown data format');
}

const board = data as OneBoardDatabaseResult[];

for (const row of board) {
if (!row || !row.boardId || !row.boardName) {
    return false;
    }
}
return true;
};
