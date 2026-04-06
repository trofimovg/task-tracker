import express from 'express';
import { ADMIN_LOGIN,ADMIN_PASSWORD, Port } from './config';
import { cardsRouter } from './routers/cards.routers';
import { createTables } from './database/create-tables';
import basicAuth from 'express-basic-auth';

async function run() {
    await createTables();


const server = express();
server.use (express.json());
server.use(basicAuth({
    users : {[ADMIN_LOGIN]: ADMIN_PASSWORD},
    challenge: true,
   
}));




server.get('/', (req, res) => {
    res.send('Hello, World!');
});


server.use('/cards', cardsRouter);


server.listen(Port);
}

run().catch((error) => console.error(error));

