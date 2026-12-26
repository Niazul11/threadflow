// Thrown when a request cannot be completed. The message is shown to the user.
export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
