// This file is used to manage any client-side session logic.
// For this application, a connection establishes a session with the backend which gives a username.
// To persist the username across soft-refreshes in the same tab without creating a new connection each time,
// we could store it in sessionStorage, although socket.io makes a new connection upon refresh anyway.
// But keeping it pure to the prompt: no login system, ID resets when page refreshes.

export const getLocalSession = () => sessionStorage.getItem('sessionId');

export const setLocalSession = (id) => sessionStorage.setItem('sessionId', id);

export const clearLocalSession = () => sessionStorage.removeItem('sessionId');
