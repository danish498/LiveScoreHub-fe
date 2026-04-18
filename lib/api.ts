import { AxiosResponse } from "axios";
import axiosInstance from "./axiosInstance";
import { Comment, Match, User } from "./types";

const unwrapResponse = <T,>(res: AxiosResponse<T> | T): T =>
  res && typeof res === "object" && "data" in res ? res.data : res;

export const fetchMatches = (): Promise<Match[]> =>
  axiosInstance.get<Match[]>("/matches").then(unwrapResponse);

export const fetchCommentary = (matchId: number): Promise<Comment[]> =>
  axiosInstance.get<Comment[]>(`/matches/${matchId}/commentary`).then(unwrapResponse);

export const fetchUsers = (): Promise<User[]> =>
  axiosInstance.get<User[]>("/users").then(unwrapResponse);

export const fetchUserById = (id: number): Promise<User> =>
  axiosInstance.get<User>(`/users/${id}`).then(unwrapResponse);
