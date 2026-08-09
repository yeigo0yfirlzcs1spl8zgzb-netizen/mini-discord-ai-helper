import { SlashCommandBuilder } from "discord.js"

export const urlsCommand = new SlashCommandBuilder()
    .setName("urls")
    .setDescription("Сводка и highlights по указанным ссылкам")
    .addStringOption((option) =>
        option
            .setName("ссылки")
            .setDescription("URL через пробел или запятую (до 5)")
            .setRequired(true),
    )
