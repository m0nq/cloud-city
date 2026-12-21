import { numericValuesEquivalent, resolveAliasedEnv } from '../../scripts/env-alias';

describe('resolveAliasedEnv', () => {
    const resolve = (environment: Record<string, string | undefined>) =>
        resolveAliasedEnv(environment, 'CC_VALUE', 'LEGACY_VALUE', 'default');

    it.each([
        [{}, 'default'],
        [{ CC_VALUE: '' }, 'default'],
        [{ LEGACY_VALUE: '' }, 'default'],
        [{ CC_VALUE: '', LEGACY_VALUE: '' }, 'default'],
        [{ CC_VALUE: '', LEGACY_VALUE: 'legacy' }, 'legacy'],
        [{ CC_VALUE: 'descriptive', LEGACY_VALUE: '' }, 'descriptive'],
        [{ CC_VALUE: 'descriptive' }, 'descriptive'],
        [{ LEGACY_VALUE: 'legacy' }, 'legacy'],
        [{ CC_VALUE: 'same', LEGACY_VALUE: 'same' }, 'same']
    ])('resolves %j to %j', (environment, expected) => {
        expect(resolve(environment)).toBe(expected);
    });

    it('rejects conflicting non-empty values before the caller validates the value', () => {
        expect(() => resolve({ CC_VALUE: 'descriptive', LEGACY_VALUE: 'legacy' })).toThrow(
            'Conflicting environment variables: CC_VALUE and LEGACY_VALUE'
        );
    });

    it('preserves an invalid single value for existing validation to reject', () => {
        expect(resolve({ CC_VALUE: 'invalid' })).toBe('invalid');
        expect(resolve({ LEGACY_VALUE: 'invalid' })).toBe('invalid');
    });

    it('supports effective-value equivalence for boolean aliases', () => {
        const resolveBoolean = (environment: Record<string, string | undefined>) =>
            resolveAliasedEnv(environment, 'CC_FLAG', 'LEGACY_FLAG', '0', (descriptive, legacy) =>
                (descriptive === '1') === (legacy === '1')
            );

        expect(resolveBoolean({ CC_FLAG: '1', LEGACY_FLAG: '1' })).toBe('1');
        expect(resolveBoolean({ CC_FLAG: '0', LEGACY_FLAG: '2' })).toBe('0');
        expect(() => resolveBoolean({ CC_FLAG: '1', LEGACY_FLAG: '0' })).toThrow(
            'Conflicting environment variables: CC_FLAG and LEGACY_FLAG'
        );
    });

    it.each([
        ['4318', '4318'],
        ['4318.0', '4318'],
        ['4.318e3', '4318'],
        [' 4318 ', '4318'],
        ['+4318', '4318'],
        ['0', '0.0'],
        ['   ', '0'],
        ['4318.50', '4318.5'],
        ['6.5536e4', '65536'],
        ['Infinity', 'Infinity'],
        ['NaN', 'NaN']
    ])('accepts equivalent numeric aliases %j and %j', (descriptive, legacy) => {
        expect(
            resolveAliasedEnv(
                { CC_PORT: descriptive, LEGACY_PORT: legacy },
                'CC_PORT',
                'LEGACY_PORT',
                '4318',
                numericValuesEquivalent
            )
        ).toBe(descriptive);
    });

    it.each([
        ['4318', '4319'],
        ['4318', 'not-a-port'],
        ['Infinity', '65536'],
        ['4318.5', '4318']
    ])('rejects non-equivalent numeric aliases %j and %j', (descriptive, legacy) => {
        expect(() =>
            resolveAliasedEnv(
                { CC_PORT: descriptive, LEGACY_PORT: legacy },
                'CC_PORT',
                'LEGACY_PORT',
                '4318',
                numericValuesEquivalent
            )
        ).toThrow('Conflicting environment variables: CC_PORT and LEGACY_PORT');
    });

    it.each([
        ['not-a-port', 'not-a-port'],
        ['Infinity', 'Infinity'],
        ['4318.5', '4318.5'],
        ['65536', '65536'],
        ['-1', '-1']
    ])('preserves identical invalid numeric values for caller validation: %j', (descriptive, legacy) => {
        expect(
            resolveAliasedEnv(
                { CC_PORT: descriptive, LEGACY_PORT: legacy },
                'CC_PORT',
                'LEGACY_PORT',
                '4318',
                numericValuesEquivalent
            )
        ).toBe(descriptive);
    });

    it('preserves the baseline whitespace-only port value for Node validation', () => {
        expect(
            resolveAliasedEnv({ CC_PORT: '   ' }, 'CC_PORT', 'LEGACY_PORT', '4318', numericValuesEquivalent)
        ).toBe('   ');
    });
});
