import { getDB } from "./db";
import { createRepo, type Repo } from "./repo";

let repo: Repo | undefined;
export function getRepo(): Repo {
  repo ??= createRepo(getDB());
  return repo;
}
