import express from 'express';
import { Port } from './config';
import { cardsRouter } from './routers/cards.routers';
import { createTables } from './database/create-tables';


async function run() {
    await createTables();


const server = express();
server.use (express.json());
server.get('/', (req, res) => {
    res.send('Hello, World!');
});


server.use('/cards', cardsRouter);


server.listen(Port);
}

run().catch((error) => console.error(error));

