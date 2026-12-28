import React from "react";
import { Access } from "./Access";
import { Activity } from "./Activity";
import { AIPrivacy } from "./AIPrivacy";
import { Auth } from "./Auth";
import { Close } from "./Close";
import { Encrypt } from "./Encrypt";
import { Future } from "./Future";
import { Infra } from "./Infra";
import { Open } from "./Open";
import { S } from "./timing";

// The journey, in the order the narration tells it.
export type SceneDef = { a: number; b: number; el: React.ReactNode };
export const SCENES: SceneDef[] = [
  { a: 0, b: S.enc, el: <Open /> },
  { a: S.enc, b: S.acc, el: <Encrypt /> },
  { a: S.acc, b: S.log, el: <Access /> },
  { a: S.log, b: S.auth, el: <Activity /> },
  { a: S.auth, b: S.infra, el: <Auth /> },
  { a: S.infra, b: S.ai, el: <Infra /> },
  { a: S.ai, b: S.future, el: <AIPrivacy /> },
  { a: S.future, b: S.close, el: <Future /> },
  { a: S.close, b: S.fin + 20, el: <Close /> },
];
