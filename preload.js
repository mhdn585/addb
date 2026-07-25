const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  db: {
    list: () => ipcRenderer.invoke('db:list'),
    create: (name) => ipcRenderer.invoke('db:create', name),
    remove: (name) => ipcRenderer.invoke('db:delete', name),
    dir: () => ipcRenderer.invoke('db:dir')
  },
  table: {
    list: (dbName) => ipcRenderer.invoke('table:list', dbName),
    create: (dbName, tableName, columns) => ipcRenderer.invoke('table:create', dbName, tableName, columns),
    drop: (dbName, tableName) => ipcRenderer.invoke('table:drop', dbName, tableName)
  },
  record: {
    select: (dbName, tableName) => ipcRenderer.invoke('record:select', dbName, tableName),
    insert: (dbName, tableName, rowData) => ipcRenderer.invoke('record:insert', dbName, tableName, rowData),
    update: (dbName, tableName, id, rowData) => ipcRenderer.invoke('record:update', dbName, tableName, id, rowData),
    remove: (dbName, tableName, id) => ipcRenderer.invoke('record:delete', dbName, tableName, id)
  }
});
