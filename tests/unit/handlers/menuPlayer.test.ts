import { expect } from 'chai';
import type { IPlayer } from '../../../src/code/player/types.js';
import type { IMenus } from '../../../src/code/menu/menus/types.js';
import { MenuPlayerHandler } from '../../../src/code/handlers/menuPlayer.js';
import type { AnimationChangeListener } from '../../../src/code/animation/types.js';

describe('menu and player handler', () => {
    function createHandler() {
        const calls: string[] = [];
        const press = new Map<string, (event?: unknown) => void>();
        const button = (name: string) => (listener: (event?: unknown) => void) => { press.set(name, listener); return () => () => { }; };

        const menus = {
            watch: { onWatch: button('open') },
            closePlayer: { onClosePlayer: button('close') },
            playback: {
                onRestart: button('restart'),
                onPrevious: button('previous'),
                onToggle: button('toggle'),
                onNext: button('next'),
                onChangeSpeed: button('setSpeed'),
                onJump: button('jump'),
                show: (progress: number, isPlaying: boolean) => calls.push(`show ${progress} ${isPlaying}`),
            },
            playerSplit: { onToggleSplitView: button('toggleSplitView') },
        };

        let report: AnimationChangeListener = () => { };
        const player = {
            open: () => calls.push('open'),
            close: () => calls.push('close'),
            restart: () => calls.push('restart'),
            previous: () => calls.push('previous'),
            toggle: () => calls.push('toggle'),
            next: () => calls.push('next'),
            jumpTo: (progress: number) => calls.push(`jumpTo ${progress}`),
            setSpeed: (speed: number) => calls.push(`setSpeed ${speed}`),
            toggleSplitView: () => calls.push('toggleSplitView'),
            onChange: (listener: AnimationChangeListener) => { report = listener; return () => () => { }; },
        };

        const handler = new MenuPlayerHandler(menus as unknown as IMenus, player as unknown as IPlayer);
        handler.startListening();

        return { calls, press, report: (progress: number, isPlaying: boolean) => report({ progress, isPlaying }) };
    }

    it('does what each button of the player asks', () => {
        const { calls, press } = createHandler();
        const names = ['open', 'restart', 'previous', 'toggle', 'next', 'toggleSplitView', 'close'];

        names.forEach((name) => press.get(name)?.());

        expect(calls).to.deep.equal(names);
    });

    it('passes the chosen speed to the player', () => {
        const { calls, press } = createHandler();

        press.get('setSpeed')?.({ speed: 0.75 });

        expect(calls).to.deep.equal(['setSpeed 0.75']);
    });

    it('passes the chosen place to the player', () => {
        const { calls, press } = createHandler();

        press.get('jump')?.({ progress: 0.5 });

        expect(calls).to.deep.equal(['jumpTo 0.5']);
    });

    it('shows how far the player is and whether it is playing', () => {
        const { calls, report } = createHandler();

        report(0.4, true);

        expect(calls).to.deep.equal(['show 0.4 true']);
    });
});
