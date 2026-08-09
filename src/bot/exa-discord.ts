import { EmbedBuilder, type APIEmbed, type ChatInputCommandInteraction } from "discord.js"
import { ExaAPI } from "../exa/exa"

const DISCORD_EMBEDS_MAX_CHARS = 6000

export type EmbedItem = {
    title: string
    url: string
    description: string
    footer?: string
}

export function truncateText(text: string, max: number): string {
    if (text.length <= max) {
        return text
    }

    return `${text.slice(0, max - 1)}…`
}

export function estimateEmbedChars(embed: APIEmbed): number {
    let size = 0

    if (embed.title) {
        size += embed.title.length
    }

    if (embed.description) {
        size += embed.description.length
    }

    if (embed.footer?.text) {
        size += embed.footer.text.length
    }

    if (embed.url) {
        size += embed.url.length
    }

    for (const field of embed.fields ?? []) {
        size += (field.name?.length ?? 0) + (field.value?.length ?? 0)
    }

    return size
}

export function buildEmbedsWithinLimit(
    items: EmbedItem[],
    contentLength: number,
    maxEmbeds = 5,
): EmbedBuilder[] {
    const budget = DISCORD_EMBEDS_MAX_CHARS - contentLength - 50
    const embeds: EmbedBuilder[] = []
    let used = 0

    for (const item of items) {
        if (embeds.length >= maxEmbeds) {
            break
        }

        const remaining = budget - used
        if (remaining < 150) {
            break
        }

        const slotsLeft = maxEmbeds - embeds.length
        const descLimit = Math.min(900, Math.floor(remaining / slotsLeft) - 80)

        const title = truncateText(item.title, 256)
        const description = truncateText(item.description, Math.max(100, descLimit))

        const embed = new EmbedBuilder()
            .setTitle(title)
            .setURL(item.url)
            .setDescription(description)

        if (item.footer) {
            embed.setFooter({ text: truncateText(item.footer, 2048) })
        }

        const size = estimateEmbedChars(embed.toJSON())
        if (used + size > budget && embeds.length > 0) {
            break
        }

        used += size
        embeds.push(embed)
    }

    return embeds
}

export const exa = new ExaAPI()

const MAX_URLS = 5

export function parseUrls(raw: string): string[] {
    return [...new Set(
        raw
            .split(/[\s,]+/)
            .map((part) => part.trim())
            .filter((part) => /^https?:\/\//i.test(part)),
    )].slice(0, MAX_URLS)
}

export async function ensureExaKey(
    interaction: ChatInputCommandInteraction,
): Promise<boolean> {
    if (process.env.EXA_API_KEY) {
        return true
    }

    await interaction.reply({
        content: "Exa недоступна: не задан EXA_API_KEY.",
        ephemeral: true,
    })
    return false
}
