import { expect } from 'chai';
import { blue, fabric, red } from './consts.js';
import { createPath, createPattern, createZigZag } from './mocks.js';
import { Converter } from '../../../src/code/data-model/converter.js';
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';

const square = [[0, 0], [2, 2], [2, 0], [0, 2]] as [number, number][];

describe('converter', () => {
    const converter = new Converter();

    it('has the version of the data model', () => {
        expect(converter.version).to.equal('0.0.0.1');
    });

    it('copies the name and the fabric', () => {
        const pattern = createPattern(createPath(blue, square));

        const model = converter.convertToDataModel('my pattern', pattern);

        expect(model.version).to.equal('0.0.0.1');
        expect(model.name).to.equal('my pattern');
        expect(model.fabric).to.deep.equal({
            name: fabric.name,
            columns: fabric.columns,
            rows: fabric.rows,
            color: fabric.color,
            dots: { color: fabric.dots.color },
            threads: { color: fabric.threads.color },
        });
    });

    it('makes plain arrays that survive JSON', () => {
        const pattern = createPattern(createPath(blue, square));

        const model = converter.convertToDataModel('a', pattern);

        expect(Array.isArray(model.pattern[0].needlePath.indexesX)).to.equal(true);
        expect(JSON.parse(JSON.stringify(model))).to.deep.equal(model);
        expect(model.pattern[0].needlePath).to.deep.equal({ indexesX: [0, 2, 2, 0], indexesY: [0, 2, 0, 2] });
    });

    it('keeps the order of the paths', () => {
        const first = createPath(blue, square);
        const second = createPath(red, [[4, 4], [6, 6]]);
        const third = createPath(blue, [[8, 8], [10, 10]]);

        const model = converter.convertToDataModel('a', createPattern(first, second, third));

        expect(model.pattern.map((path) => path.needlePath.indexesX[0])).to.deep.equal([0, 4, 8]);
    });

    it('numbers the threads in the order they first appear', () => {
        const model = converter.convertToDataModel('a', createPattern(createPath(red, square), createPath(blue, square), createPath(red, square)));

        expect(model.threads).to.deep.equal([red, blue]);
        expect(model.pattern.map((path) => path.threadIndex)).to.deep.equal([0, 1, 0]);
    });

    it('saves one thread for paths with the same name, colour and width', () => {
        const model = converter.convertToDataModel('a', createPattern(createPath(blue, square), createPath(blue, square)));

        expect(model.threads).to.have.length(1);
    });

    it('keeps threads apart that differ only by name', () => {
        const other = { ...blue, name: 'DMC 322' };

        const model = converter.convertToDataModel('a', createPattern(createPath(blue, square), createPath(other, square)));

        expect(model.threads.map((thread) => thread.name)).to.deep.equal(['DMC 321', 'DMC 322']);
        expect(model.pattern.map((path) => path.threadIndex)).to.deep.equal([0, 1]);
    });

    it('keeps threads apart that differ only by colour', () => {
        const other = { ...blue, color: '#000000' };

        const model = converter.convertToDataModel('a', createPattern(createPath(blue, square), createPath(other, square)));

        expect(model.threads).to.have.length(2);
    });

    it('keeps threads apart that differ only by width', () => {
        const other = { ...blue, width: 6 };

        const model = converter.convertToDataModel('a', createPattern(createPath(blue, square), createPath(other, square)));

        expect(model.threads).to.have.length(2);
    });

    it('does not save empty paths, paths with one point or the threads only they use', () => {
        const empty = createPath(red, []);
        const single = createPath(red, [[4, 4]]);
        const stitched = createPath(blue, square);

        const model = converter.convertToDataModel('a', createPattern(empty, single, stitched));

        expect(model.threads).to.deep.equal([blue]);
        expect(model.pattern).to.have.length(1);
        expect(model.pattern[0].threadIndex).to.equal(0);
    });

    it('saves a path of two points, the shortest stitch', () => {
        const model = converter.convertToDataModel('a', createPattern(createPath(blue, [[0, 0], [2, 2]])));

        expect(model.pattern).to.have.length(1);
    });

    it('gives an empty pattern when nothing is drawn', () => {
        const model = converter.convertToDataModel('a', createPattern(createPath(blue, [])));

        expect(model.threads).to.deep.equal([]);
        expect(model.pattern).to.deep.equal([]);
    });

    it('gives the same drawing back after a round trip', () => {
        const pattern = createPattern(createPath(blue, square), createPath(red, [[4, 4], [6, 6], [6, 4]]));

        const model = converter.convertToDataModel('a', pattern);
        const back = converter.convertToCrosslyPattern(model);

        expect(back.fabric).to.deep.equal(pattern.fabric);
        expect(back.stitch).to.have.length(2);
        back.stitch.forEach((path, index) => {
            const original = pattern.stitch[index];
            expect([path.name, path.color, path.width]).to.deep.equal([original.name, original.color, original.width]);
            expect(Array.from(path.indexesX)).to.deep.equal(Array.from(original.indexesX));
            expect(Array.from(path.indexesY)).to.deep.equal(Array.from(original.indexesY));
        });
    });

    it('refuses a data model of another version', () => {
        const model = converter.convertToDataModel('a', createPattern(createPath(blue, square)));

        expect(() => converter.convertToCrosslyPattern({ ...model, version: '0.0.0.2' })).to.throw(/version/);
    });

    describe('makes data models that the shared rules accept', () => {
        const rules = new DataModelValidator();

        const drawings = {
            'one path': createPattern(createPath(blue, square)),
            'two threads': createPattern(createPath(blue, square), createPath(red, [[4, 4], [6, 6]])),
            'threads that differ only by name': createPattern(createPath(blue, square), createPath({ ...blue, name: 'DMC 322' }, square)),
            'a drawing with empty paths': createPattern(createPath(red, []), createPath(blue, square), createPath(red, [[4, 4]])),
            'nothing drawn': createPattern(createPath(blue, [])),
            'a very long path': createPattern(createZigZag(blue, 300000)),
        };

        Object.entries(drawings).forEach(([what, pattern]) => {
            it(what, () => {
                const model = converter.convertToDataModel('a', pattern);

                expect(rules.validate(model)).to.equal(undefined);
            });
        });
    });

    it('converts a very long path', () => {
        const pattern = createPattern(createZigZag(blue, 300000));

        const model = converter.convertToDataModel('a', pattern);
        const back = converter.convertToCrosslyPattern(model);

        expect(model.pattern[0].needlePath.indexesX).to.have.length(300000);
        expect(back.stitch[0].length).to.equal(300000);
    });
});
