import { Board, CreateBoardRequest } from "../../types/boards";
import { idParams } from "../../types/common/id.params";
import express, { Request,Response } from 'express';

export const validateBoardInput = (
    {body}: Request<idParams, Board, CreateBoardRequest>,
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