import { Column, CreateColumnRequest } from "../../types/columns";
import express, { Request,Response } from 'express';

export const validateColumnInput = (
    {body}: Request<unknown, Column, CreateColumnRequest>,
    res: Response,
    next: () => void
) => {
if (!body || typeof body !== 'object' || typeof body.name !== 'string') {
    res.status(400).send ({ 
        error: 'Request body must be an object'
     });
     return;
}
        next();
      }