import '@testing-library/jest-dom';

// jsdom does not implement scrollIntoView (used by MessagesPage / RegisterProfilePage)
window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
