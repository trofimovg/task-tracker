import express, { Request, Response } from 'express';
import { Card, CreateCardRequest, GetCardsResponse } from '../types/cards';
import { idParams } from '../types/common/id.params';
import {
  createCard,
  deleteCard,
  updateCard,
  getManyCards,
  getOneCard,
} from '../database/cards-repository';
import { randomUUID } from 'crypto';
import { validateCardInput } from './validation/validate-card-input';

export const cardsRouter = express.Router();

cardsRouter.get(
  '/',
  async (req: Request<{}, {}>, res: Response<GetCardsResponse>) => {
    const cards = await getManyCards();
    res.send(cards);
  },
);

cardsRouter.get(
  '/:id',
  async (
    req: Request<idParams, Card | string, {}>,
    res: Response<Card | string>,
  ) => {
    const card = await getOneCard(req.params.id);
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
    req: Request<{}, Card, CreateCardRequest>,
    res: Response<Card>,
  ) => {
    const card: Card = {
      text: req.body.text,
      id: randomUUID(),
    };

    await createCard(card);

    res.send(card);
  },
);
cardsRouter.put(
  '/:id',
  validateCardInput,
  async (
    req: Request<idParams, Card, CreateCardRequest>,
    res: Response<Card | { error: string }>,
  ) => {
    const card = {
      id: req.params.id,
      text: req.body.text,
    };

    await updateCard(card);

    res.send(card);
  },
);
cardsRouter.delete(
  '/:id',
  async (req: Request<idParams>, res: Response<void>) => {
    await deleteCard(req.params.id);
    res.status(204).send();
  },
);
