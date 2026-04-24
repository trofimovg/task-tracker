import express, { Request, Response } from 'express';
import { Column, CreateColumnRequest, GetColumnResponse } from '../types/columns';
import {
  createColumn,
  deleteColumn,
  updateColumn,
  getManyColumns,
  getOneColumn,
} from '../database/columns-repository';
import { randomUUID } from 'crypto';
import { validateColumnInput } from './validation';
import { BoardIdParams, ColumnIdParams } from '../types/common/id.params';

export const columnsRouter = express.Router({ mergeParams: true }) as any;

columnsRouter.get(
  '/',
  async (req: Request<BoardIdParams, {}>, res: Response<GetColumnResponse>) => {
    const columns = await getManyColumns(req.params.BoardId);
    res.send(columns);
  },
);

columnsRouter.get(
  '/:ColumnId',
  async (
    req: Request<ColumnIdParams, Column | string, {}>,
    res: Response<Column | string>,
  ) => {
    const column = await getOneColumn(req.params.ColumnId, req.params.BoardId);
    if (!column) {
      res.status(404).send(`Column with id not found`);
      return;
    }
    res.send(column);
  },
);
columnsRouter.post(
  '/',
  validateColumnInput,
  async (
    req: Request<BoardIdParams, Column, CreateColumnRequest>,
    res: Response<Column>,
  ) => {
    const column: Column = {
      name: req.body.name,
      id: randomUUID(),
      boardId: req.params.BoardId,
    };

    await createColumn(column);

    res.send(column);
  },
);
columnsRouter.put(
  '/:columnId',
  validateColumnInput,
  async (
    req: Request<ColumnIdParams, Column, CreateColumnRequest>,
    res: Response<Column | { error: string }>,
  ) => {
    const column = {
      id: req.params.ColumnId,
      name: req.body.name,
      boardId: req.params.BoardId,
    };

    await updateColumn(column);

    res.send(column);
  },
);
columnsRouter.delete(
  '/:columnId',
  async (req: Request<ColumnIdParams>, res: Response<void>) => {
    await deleteColumn(req.params.ColumnId, req.params.BoardId);
    res.status(204).send();
  },
);
