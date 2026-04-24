import { Card, CreateCardRequest } from "../../types/cards";
import express, { Request,Response } from 'express';

export const validateCardInput = (
    {body}: Request<unknown, Card, CreateCardRequest>,
    res: Response,
    next: () => void
) => {
if (!body || typeof body !== 'object' || typeof body.text !== 'string') {
    res.status(400).send ({ 
        error: 'Request body must be an object'
     });
     return;
}
        next();
      }