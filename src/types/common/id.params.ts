export type idParams = {
    id: string;
};

export type BoardIdParams = {
    BoardId: string;
    };
    
    export type ColumnIdParams = BoardIdParams & {
    ColumnId: string;
    };

    export type CardIdParams = ColumnIdParams & {
        cardId: string;
        ColumnId: string;
        BoardId: string;
    };
    
