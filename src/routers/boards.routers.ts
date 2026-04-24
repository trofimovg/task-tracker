import express, { Request, Response } from 'express';
import { Board, CreateBoardRequest, GetBoardResponse } from '../types/boards';
import {
  createBoard,
  deleteBoard,
  updateBoard,
  getManyBoards,
  getOneBoard,
} from '../database/boards-repository';
import { randomUUID } from 'crypto';
import { validateBoardInput } from './validation';
import { BoardIdParams } from '../types/common/id.params';

export const boardsRouter = express.Router() as any;

boardsRouter.get(
  '/',
  async (req: Request<{}, {}>, res: Response<GetBoardResponse[]>) => {
    const board = await getManyBoards();
    res.send(board);
  },
);

boardsRouter.get(
  '/:BoardId',
  async (
    req: Request<BoardIdParams, GetBoardResponse | string, {}>,
    res: Response<GetBoardResponse | string>,
  ) => {
    const board = await getOneBoard(req.params.BoardId);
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
  '/:BoardId',
  validateBoardInput,
  async (
    req: Request<BoardIdParams, Board, CreateBoardRequest>,
    res: Response<Board | { error: string }>,
  ) => {
    const board = {
      id: req.params.BoardId,
      name: req.body.name,
    };

    await updateBoard(board);

    res.send(board);
  },
);
boardsRouter.delete(
  '/:BoardId',
  async (req: Request<BoardIdParams>, res: Response<void>) => {
    await deleteBoard(req.params.BoardId);
    res.status(204).send();
  },
);
