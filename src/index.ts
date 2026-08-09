import "dotenv/config";
import client  from "./bot/client";

import './bot/routes/messages'
import './bot/routes/exa-interactions'
import { ExaAPI } from "./exa/exa";

export const exa = new ExaAPI()

client.login(process.env.DISCORD_BOT_TOKEN!);