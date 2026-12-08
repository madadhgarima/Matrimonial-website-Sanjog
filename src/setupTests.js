import '@testing-library/jest-dom';

// jsdom does not implement scrollIntoView or scrollTo
window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
window.scrollTo = function scrollTo() {};

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
