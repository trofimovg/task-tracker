import express, {Request, Response} from 'express';
import { ADMIN_LOGIN,ADMIN_PASSWORD, Port } from './config';
import { cardsRouter } from './routers/cards.routers';
import { createTables } from './database/create-tables';
import basicAuth from 'express-basic-auth';
import { logger } from './types/logger';
import { boardsRouter } from './routers/boards.routers';
import { columnsRouter } from './routers/columns.routers';


async function run() {
    await createTables();


const server = express();
 
server.use(basicAuth({
    users: { [ADMIN_LOGIN]: ADMIN_PASSWORD },
    challenge: true,
}),
);
server.use (express.json());
    server.use(logger);
   



server.get('/', (req, res) => {
    res.send('Hello, World!');
});

server.use('/boards', boardsRouter);
server.use('/boards/:BoardId/columns', columnsRouter);
server.use('/boards/:BoardId/columns/:ColumnId/cards', cardsRouter);


server.listen(Port);
}

run().catch((error) => console.error(error));

