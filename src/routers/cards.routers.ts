import express, { Request, Response } from 'express';
import { Card, CreateCardRequest, GetCardsResponse, UpdateCardRequest } from '../types/cards';
import {
  createCard,
  deleteCard,
  updateCard,
  getManyCards,
  getOneCard,
} from '../database/cards-repository';
import { randomUUID } from 'crypto';
import { validateCardInput } from './validation/validate-card-input';
import { CardIdParams, ColumnIdParams } from '../types/common/id.params';
import { checkCardExistence, checkColumnExistence } from './middleware';
import { getOneColumn } from '../database/columns-repository';

export const cardsRouter = express.Router({ mergeParams: true }) as any;

cardsRouter.get(
  '/',
  async (req: Request<ColumnIdParams, {}>, 
    res: Response<GetCardsResponse>) => {
    const cards = await getManyCards(req.params);
    res.send(cards);
  },
);

cardsRouter.get(
  '/:cardId',
  async (
    req: Request<CardIdParams, Card | string, {}>,
    res: Response<Card | string>,
  ) => {
    const card = await getOneCard( 
      req.params
    );
  
    if (!card) {
      res.status(404).send(`Card with id not found`);
      return;
    }
    res.send(card);
  },
);
cardsRouter.post(
  '/',
  validateCardInput,
  async (
    req: Request<ColumnIdParams, Card, CreateCardRequest>,
    res: Response<Card>,
  ) => {
    const card: Card = {
      text: req.body.text,
      id: randomUUID(),
      columnId: req.params.ColumnId,
      boardId: req.params.BoardId,
    };

    await createCard(card);

    res.send(card);
  },
);
cardsRouter.put(
  '/:cardId',
  validateCardInput,
  checkColumnExistence,
checkCardExistence, 
  async (
   {body,params}: Request<CardIdParams, Card, UpdateCardRequest>,
    res: Response<Card | string>,
  ) => {
 if (params.ColumnId !== body.columnId) {
  const column = await  getOneColumn(body.columnId, params.BoardId);
  if (!column) {
    res.status(404).send('Column not found');
    return;
  }
 }

    const card: Card = {
      id: params.cardId,
      text: body.text,
      columnId: body.columnId,
      boardId: body.boardId,
    };

    await updateCard(card);

    res.send(card);
  },
);
cardsRouter.delete(
  '/:cardId',
  checkCardExistence,
  async (req: Request<CardIdParams>, res: Response<void>) => {
    await deleteCard(req.params.cardId, req.params.ColumnId, req.params.BoardId);
    res.status(204).send();
  },
);
