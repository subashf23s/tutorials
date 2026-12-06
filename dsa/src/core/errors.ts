export class NotImplementedError extends Error {
  constructor(what: string) {
    super(`${what} is not implemented yet. Open the chapter exercise and fill it in.`);
    this.name = 'NotImplementedError';
  }
}
