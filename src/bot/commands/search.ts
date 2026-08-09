import { SlashCommandBuilder } from "discord.js"

export const searchCommand = new SlashCommandBuilder()
    .setName("search")
    .setDescription("Поиск в интернете по вашему вопросу")
    .addStringOption((option) =>
        option
            .setName("вопрос")
            .setDescription("Что искать")
            .setRequired(true),
    )
    .addNumberOption((option) =>
        option
            .setName("кол-во")
            .setDescription("кол-во результатов")
            .setRequired(false),
    )
