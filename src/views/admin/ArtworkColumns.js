// 列配置
export const artworkColumns = [
    { title: '封面', key: 'cover', width: 120 },
    { title: '画作名称', dataIndex: 'title', key: 'title' },
    { title: '系列', dataIndex: 'series', key: 'series' },
    {
        title: '年份',
        dataIndex: 'year',
        key: 'year',
        sorter: (a, b) => a.year - b.year
    },
    { title: '操作', key: 'action', width: 150 }
];
