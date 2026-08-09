import { ChatInputCommandInteraction, EmbedBuilder, Events } from "discord.js"
import client from "../client"
import { buildEmbedsWithinLimit, ensureExaKey, exa, parseUrls, truncateText } from "../exa-discord"

const MAX_EMBEDS = 5
const HIGHLIGHT_SNIPPET = 400

client.on(Events.InteractionCreate, async (interaction) => {


    if (!interaction.isChatInputCommand()) {
        return
    }

    const { commandName } = interaction

    if (commandName !== "search" && commandName !== "ask" && commandName !== "urls") {
        return
    }

    if (!(await ensureExaKey(interaction))) {
        return
    }

    await interaction.deferReply()

    try {
        if (commandName === "search") {
            await handleSearch(interaction)
            return
        }

        if (commandName === "ask") {
            await handleAsk(interaction)
            return
        }

        await handleUrls(interaction)
    } catch (error) {
        console.error(`Exa ${commandName} error:`, error)
        await interaction.editReply({
            content: "Не удалось выполнить запрос. Попробуйте позже.",
        })
    }
})

async function handleSearch(interaction: ChatInputCommandInteraction) {
    const query = interaction.options.getString("вопрос", true)
    const numResults = interaction.options.getNumber("кол-во") ?? MAX_EMBEDS

    const { results } = await exa.search({
        query,
        numResults: Math.min(Math.max(1, numResults), 10),
    })

    if (!results.length) {
        await interaction.editReply({ content: "Ничего не найдено." })
        return
    }

    const content = `Результаты по запросу: **${query}**`
    const items = results.slice(0, MAX_EMBEDS).map((result, index) => {
        const highlights = result.highlights?.slice(0, 2).join("\n\n")
        const description = highlights || result.url

        return {
            title: result.title ?? `Результат ${index + 1}`,
            url: result.url,
            description: truncateText(description, HIGHLIGHT_SNIPPET * 2),
            footer: result.publishedDate ?? undefined,
        }
    })

    await interaction.editReply({
        content,
        embeds: buildEmbedsWithinLimit(items, content.length, MAX_EMBEDS),
    })
}

async function handleAsk(interaction: ChatInputCommandInteraction) {
    const question = interaction.options.getString("вопрос", true)
    const response = await exa.answer({ question })

    const rawAnswer = response.answer
    const answerText = truncateText(
        typeof rawAnswer === "string" ? rawAnswer : JSON.stringify(rawAnswer, null, 2),
        3000,
    )
    const citations = response.citations ?? []

    const content = `**${question}**`
    const embed = new EmbedBuilder()
        .setTitle("Ответ")
        .setDescription(answerText || "Пустой ответ.")

    if (citations.length) {
        const sources = citations
            .slice(0, 5)
            .map((c, i) => `${i + 1}. [${truncateText(c.title ?? c.url, 80)}](${c.url})`)
            .join("\n")
        embed.addFields({ name: "Источники", value: truncateText(sources, 1024) })
    }

    await interaction.editReply({
        content,
        embeds: [embed],
    })
}

async function handleUrls(interaction: ChatInputCommandInteraction) {
    const raw = interaction.options.getString("ссылки", true)
    const urls = parseUrls(raw)

    if (!urls.length) {
        await interaction.editReply({
            content: "Укажите хотя бы одну ссылку, начинающуюся с http:// или https://",
        })
        return
    }

    const { results } = await exa.urlContext({ urls })

    if (!results.length) {
        await interaction.editReply({ content: "Не удалось получить содержимое по ссылкам." })
        return
    }

    const content = `Контекст по ${urls.length} ссылкам:`
    const items = results.slice(0, MAX_EMBEDS).map((result, index) => {
        const summary = result.summary
        const highlights = result.highlights?.slice(0, 2).join("\n\n")
        const description = summary || highlights || "Нет текста."

        return {
            title: result.title ?? `Страница ${index + 1}`,
            url: result.url,
            description: truncateText(description, HIGHLIGHT_SNIPPET * 2),
        }
    })

    await interaction.editReply({
        content,
        embeds: buildEmbedsWithinLimit(items, content.length, MAX_EMBEDS),
    })
}
