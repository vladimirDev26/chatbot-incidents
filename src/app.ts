import 'dotenv/config'
import * as net from 'net'
import { initBot } from '~/bot/bot'
import { env } from '~/config/env'
import { startConformityPoller } from '~/flow/incidents/conformity.poller'

const isPortInUse = (port) =>
    new Promise((resolve) => {
        const server = net.createServer()
        server.once('error', () => resolve(true))
        server.once('listening', () => server.close(() => resolve(false)))
        server.listen(port)
    })

const main = async () => {
    const { bot, handleCtx, httpServer, adapterProvider } = await initBot()

    console.log(`[bot] Iniciando con provider: ${env.provider}`)
    console.log(`[bot] Puerto: ${env.port}`)

    if (await isPortInUse(env.port)) {
        console.error(
            `[bot] El puerto ${env.port} ya está en uso. Cierra la instancia anterior del bot o cambia PORT en .env y vuelve a iniciar.`,
        )
        process.exit(1)
    }

    if (env.conformityPoller.enabled && env.conformityPoller.intervalMs > 0) {
        startConformityPoller(
            bot,
            env.conformityPoller.intervalMs,
            env.conformityPoller.idleMs,
        )
        console.log(
            `[conformidad] Poller activado cada ${env.conformityPoller.intervalMs}ms (idle ${env.conformityPoller.idleMs}ms)`,
        )
    }

    adapterProvider.on('error', (err) => {
        console.error(`[provider] Error (revisar credenciales): ${err.message}`)
    })

    adapterProvider.server.post(
        '/v1/messages',
        handleCtx(async (bot, req, res) => {
            const { number, message, urlMedia } = req.body
            await bot.sendMessage(number, message, { media: urlMedia ?? null })
            return res.end('sended')
        })
    )

    httpServer(env.port)
}

main()