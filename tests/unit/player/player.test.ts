import { expect } from 'chai';
import { FakeParts } from './mocks.js';
import { settings } from './consts.js';
import { createPath, createPattern, createZigZag } from '../data-model/mocks.js';
import { Player } from '../../../src/code/player/player.js';
import type { CrosslyCanvasPattern } from '../../../src/code/canvas/types.js';
import type { CrosslyCanvasConfig } from '../../../src/code/config/types.js';

const thread = { name: 'DMC 321', color: '#111e6a', width: 10 };

describe('player', () => {
    const short = createPattern(createPath(thread, [[1, 1], [2, 2]]));

    function createPlayer(canvasPattern: CrosslyCanvasPattern = short) {
        const parts = new FakeParts(canvasPattern);
        const element = {} as HTMLElement;
        const canvasConfig = {} as CrosslyCanvasConfig;
        const player = new Player(parts.layer, element, parts.editor, parts.canvasFactory, parts.animationFactory, canvasConfig, settings);

        return { parts, player };
    }

    it('opens on a blank fabric, centres on the pattern and starts', () => {
        const { parts, player } = createPlayer();

        player.open();

        expect(parts.calls).to.deep.equal(['layer open', 'canvas', 'animation', 'center 60', 'draw', 'start']);
        expect(parts.loaded[0].stitch.map((path) => path.length)).to.deep.equal([0]);
        expect(parts.loaded[0].fabric).to.deep.equal(short.fabric);
    });

    it('builds a new canvas every time it opens', () => {
        const { parts, player } = createPlayer();

        player.open();
        player.close();
        player.open();

        expect(parts.canvasesBuilt).to.equal(2);
    });

    it('never waits longer than the longest step', () => {
        const { parts, player } = createPlayer();

        player.open();

        expect(parts.steps).to.deep.equal([300]);
    });

    it('plays a long pattern in the set time', () => {
        const { parts, player } = createPlayer(createPattern(createZigZag(thread, 999)));

        player.open();

        expect(parts.steps).to.deep.equal([30]);
    });

    it('stops the animation and closes, and stops it only once', () => {
        const { parts, player } = createPlayer();

        player.open();
        player.close();
        player.close();

        expect(parts.calls.slice(-4)).to.deep.equal(['stop', 'dispose', 'layer close', 'layer close']);
    });

    it('pauses while playing and goes on while paused', () => {
        const { parts, player } = createPlayer();
        player.open();

        player.toggle();
        const paused = parts.isPlaying;
        player.toggle();

        expect([paused, parts.isPlaying]).to.deep.equal([false, true]);
        expect(parts.loaded).to.have.length(1);
    });

    it('plays from the start again once it has finished', () => {
        const { parts, player } = createPlayer();
        player.open();
        parts.isPlaying = false;
        parts.progress = 1;

        player.toggle();

        expect(parts.loaded).to.have.length(2);
        expect(parts.isPlaying).to.equal(true);
    });

    it('jumps on a new canvas and takes the last steps again, so the needle is drawn', () => {
        const { parts, player } = createPlayer();
        player.open();
        parts.calls.length = 0;

        player.jumpTo(1);

        expect(parts.calls).to.deep.equal(['stop', 'dispose', 'canvas', 'animation', 'center 60', 'draw', 'next', 'next']);
        expect(parts.loaded[1].stitch.map((path) => path.length)).to.deep.equal([0]);
    });

    it('keeps the back open on the next canvas', () => {
        const { parts, player } = createPlayer();
        player.open();
        player.toggleSplitView();
        parts.calls.length = 0;

        player.restart();

        expect(parts.calls).to.include('split');
    });

    it('passes a step back and a step forward to the animation', () => {
        const { parts, player } = createPlayer();
        player.open();
        parts.calls.length = 0;

        player.previous();
        player.next();

        expect(parts.calls).to.deep.equal(['previous', 'next']);
    });

    it('changes the speed at once while playing', () => {
        const { parts, player } = createPlayer();
        player.open();

        player.setSpeed(2);

        expect(parts.steps).to.deep.equal([300, 150]);
    });

    it('keeps a speed chosen while paused for the next play', () => {
        const { parts, player } = createPlayer();
        player.open();
        player.toggle();

        player.setSpeed(0.5);
        const whilePaused = parts.steps.length;
        player.toggle();

        expect(whilePaused).to.equal(1);
        expect(parts.steps).to.deep.equal([300, 600]);
    });

    it('keeps the speed when it is opened again', () => {
        const { parts, player } = createPlayer();
        player.open();
        player.setSpeed(4);
        player.close();

        player.open();

        expect(parts.steps[parts.steps.length - 1]).to.equal(75);
    });

    it('shows both sides when asked', () => {
        const { parts, player } = createPlayer();
        player.open();

        player.toggleSplitView();

        expect(parts.calls[parts.calls.length - 1]).to.equal('split');
    });

    it('centres the pattern again when its size changes, keeping the needle in view', () => {
        const { parts, player } = createPlayer();
        player.open();
        parts.calls.length = 0;

        parts.resize();

        expect(parts.calls).to.deep.equal(['center pattern', 'reveal', 'draw']);
    });

    it('ignores a change of size once it is closed', () => {
        const { parts, player } = createPlayer();
        player.open();
        player.close();
        parts.calls.length = 0;

        parts.resize();

        expect(parts.calls).to.have.length(0);
    });

    it('tells its listeners how far the animation is', () => {
        const { parts, player } = createPlayer();
        const changes: number[] = [];
        player.onChange((event) => changes.push(event.progress));
        player.open();

        parts.report(0.5);

        expect(changes).to.deep.equal([0.5]);
    });
});
