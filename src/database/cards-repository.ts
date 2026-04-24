import { Card } from '../types/cards';
import { CardIdParams, ColumnIdParams } from '../types/common/id.params';
import { sqliteAll, sqliteRun, sqliteGet } from './db-connection';

export const createCard = async (card: Card): Promise<void> => {
  await sqliteRun(
    `
      INSERT INTO cards (id, text, column_id)
      VALUES (?, ?, ?);
    `,
    [card.id, card.text, card.columnId],
  );
};

export const updateCard = async (card: Card): Promise<void> => {
  await sqliteRun(
    `
      UPDATE cards SET text = ?
      WHERE id = ? AND column_id = ?;
    `,
    [card.text, card.id, card.columnId],
  );
};

export const deleteCard = async (
  id: string,
  columnId: string,
  boardId: string,
): Promise<void> => {
  await sqliteRun(
    `
      DELETE FROM cards
      WHERE id = ? AND column_id = ?
        AND column_id IN (
          SELECT id FROM columns WHERE board_id = ?
        );
    `,
    [id, columnId, boardId],
  );
};

export const getOneCard = async ({
  cardId,
  ColumnId,
  BoardId,
}: CardIdParams): Promise<Card | null> => {
  const data = await sqliteGet(
    `
      SELECT cards.id, cards.text, cards.column_id AS "columnId", columns.board_id AS "boardId"
      FROM cards
      JOIN columns ON cards.column_id = columns.id
      WHERE cards.id = ?
        AND cards.column_id = ?
        AND columns.board_id = ?;
    `,
    [cardId, ColumnId, BoardId],
  );

  if (isCard(data)) {
    return data;
  }
  return null;
};

// GetMany
export const getManyCards = async ({
  BoardId,
  ColumnId,
}: ColumnIdParams): Promise<Card[]> => {
  const data = await sqliteAll(
    `
      SELECT cards.id, cards.text, cards.column_id AS "columnId", columns.board_id AS "boardId"
      FROM cards
      JOIN columns ON cards.column_id = columns.id
      WHERE cards.column_id = ?
        AND columns.board_id = ?;
    `,
    [ColumnId, BoardId],
  );

  if (!Array.isArray(data)) {
    console.error(`Unknown data format on GetMany: ${data}`);
    throw new Error('Unknown data format on getmany');
  }

  return data
    .map((one) => {
      if (isCard(one)) {
        return one;
      }
      return undefined;
    })
    .filter((one) => one !== undefined) as Card[];
};

const isCard = (data: unknown): data is Card => {
  const card = data as Card;
  return Boolean(
    card &&
    typeof card === 'object' &&
    card.id &&
    card.text &&
    card.columnId &&
    card.boardId,
  );
};
