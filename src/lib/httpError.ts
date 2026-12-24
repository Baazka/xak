// withAuth энэ алдааг барьж, тухайн status-тай JSON хариу буцаана
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}
