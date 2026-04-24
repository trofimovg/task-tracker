import { NextFunction,Request,Response } from "express";
import { ColumnIdParams } from "../../types/common/id.params";
import { getOneColumn } from "../../database/columns-repository";

export const checkColumnExistence = async (
    {params: {ColumnId,BoardId}}:Request<ColumnIdParams>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const column = await getOneColumn(ColumnId, BoardId);
    
    if (!column) {
        next();
        return;
    }
    res.status(404).send(`Column with id ${ColumnId} not found in board with id ${BoardId}`);
  };
