import { expect } from "chai";
import { ConfigFactory } from "../../../src/code/config/factory.js";

describe('config factory', () => {
    it('returns canvas config different than undefined', () => {
        const configFactory = new ConfigFactory();
        const config = configFactory.create();

        expect(config.canvas).not.equal(undefined);
    });

    it('gives up on a request after a minute', () => {
        const configFactory = new ConfigFactory();
        const config = configFactory.create();

        expect(config.http.timeoutMs).to.equal(60000);
    });

    it('names a new pattern Untitled', () => {
        const configFactory = new ConfigFactory();
        const config = configFactory.create();

        expect(config.pattern.defaultName).to.equal('Untitled');
    });

    it('saves every 30 seconds', () => {
        const configFactory = new ConfigFactory();
        const config = configFactory.create();

        expect(config.pattern.saveIntervalMs).to.equal(30000);
    });

    it('plays a drawing in thirty seconds, with no step longer than 300 ms', () => {
        const configFactory = new ConfigFactory();
        const config = configFactory.create();

        expect(config.player.durationMs).to.equal(30000);
        expect(config.player.maxStepMs).to.equal(300);
    });

    it('keeps the needle 60 px from the edge of the player', () => {
        const configFactory = new ConfigFactory();
        const config = configFactory.create();

        expect(config.player.revealMarginPx).to.equal(60);
    });
});
