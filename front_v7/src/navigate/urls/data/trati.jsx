export const trati = {
    id: 'trati',
    title: 'Траты',
    icon: 'ph ph-pencil-ruler',
    type: 'collapse',
    children: [
        {
            id: 'table',
            title: 'Операции',
            type: 'item',
            url: '/trati/operations',
        },
        {
            id: 'searcher',
            title: 'Поиск',
            type: 'item',
            url: '/trati/searcher',
        },
    ],
};
