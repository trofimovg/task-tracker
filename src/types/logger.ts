import express, {Request, Response} from "express";
import { request } from "node:http";

export const logger = (req: Request, res: Response, next: () => void ): void => {
console.log(`${req.method} ${req.originalUrl}`);
next();
}