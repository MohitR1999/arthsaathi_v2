/** An employee known to the system. `_id` is the externally-supplied userId. */
export interface User {
  _id: string;
  email?: string;
  createdAt: Date;
}
