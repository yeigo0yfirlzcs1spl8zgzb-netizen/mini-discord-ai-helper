import 'dotenv/config'
import { REST, Routes } from "discord.js"
import { exaCommands } from "./commands/index"


export async function registerCommands() {
    const token = process.env.DISCORD_BOT_TOKEN!
    const clientId = process.env.CLIENT_ID!


    const rest = new REST().setToken(token)
    const body = exaCommands.map((command) => command.toJSON())

    if (process.env.GUILD_ID) {
        await rest.put(
            Routes.applicationGuildCommands(clientId, process.env.GUILD_ID),
            { body },
        )
        console.log(`Слеш-команды зарегистрированы для гильдии ${process.env.GUILD_ID}`)
        return
    }

    await rest.put(Routes.applicationCommands(clientId), { body })
    console.log("Слеш-команды зарегистрированы глобально")
}


registerCommands()