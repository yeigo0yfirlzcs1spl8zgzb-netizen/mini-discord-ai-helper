import { SlashCommandBuilder } from "discord.js"

export const askCommand = new SlashCommandBuilder()
    .setName("ask")
    .setDescription("Ответ на вопрос с опорой на веб-источники")
    .addStringOption((option) =>
        option
            .setName("вопрос")
            .setDescription("Ваш вопрос")
            .setRequired(true),
    )
