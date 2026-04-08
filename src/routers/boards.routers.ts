import express, { Request, Response } from 'express';
import { Board, CreateBoardRequest, GetBoardResponse } from '../types/boards';
import { idParams } from '../types/common/id.params';
import {
  createBoard,
  deleteBoard,
  updateBoard,
  getManyBoards,
  getOneBoard,
} from '../database/boards-repository';
import { randomUUID } from 'crypto';
import { validateBoardInput } from './validation';

export const boardsRouter = express.Router();

boardsRouter.get(
  '/',
  async (req: Request<{}, {}>, res: Response<GetBoardResponse>) => {
    const boards = await getManyBoards();
    res.send(boards);
  },
);

boardsRouter.get(
  '/:id',
  async (
    req: Request<idParams, Board | string, {}>,
    res: Response<Board | string>,
  ) => {
    const board = await getOneBoard(req.params.id);
    if (!board) {
      res.status(404).send(`Board with id not found`);
      return;
    }
    res.send(board);
  },
);
boardsRouter.post(
  '/',
  validateBoardInput,
  async (
    req: Request<{}, Board, CreateBoardRequest>,
    res: Response<Board>,
  ) => {
    const board: Board = {
      name: req.body.name,
      id: randomUUID(),
    };

    await createBoard(board);

    res.send(board);
  },
);
boardsRouter.put(
  '/:id',
  validateBoardInput,
  async (
    req: Request<idParams, Board, CreateBoardRequest>,
    res: Response<Board | { error: string }>,
  ) => {
    const board = {
      id: req.params.id,
      name: req.body.name,
    };

    await updateBoard(board);

    res.send(board);
  },
);
boardsRouter.delete(
  '/:id',
  async (req: Request<idParams>, res: Response<void>) => {
    await deleteBoard(req.params.id);
    res.status(204).send();
  },
);
