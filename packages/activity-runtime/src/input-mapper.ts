/**
 * BYNOCS Clone - Input Mapper
 * Unified input handling for all activities
 */

import {
    InputAction,
    InputActionType,
    InputBinding,
    DEFAULT_INPUT_BINDINGS,
} from './types';

export type InputHandler = (action: InputAction) => void;

/**
 * Input Mapper class
 * Maps keyboard/mouse/touch to normalized actions
 */
export class InputMapper {
    private bindings: Map<string, InputBinding> = new Map();
    private handlers: Set<InputHandler> = new Set();
    private isActive = false;

    // Bound handlers for cleanup
    private boundKeyDown: (e: KeyboardEvent) => void;
    private boundKeyUp: (e: KeyboardEvent) => void;

    constructor(customBindings?: InputBinding[]) {
        const bindings = customBindings || DEFAULT_INPUT_BINDINGS;

        for (const binding of bindings) {
            this.bindings.set(binding.key, binding);
        }

        this.boundKeyDown = this.handleKeyDown.bind(this);
        this.boundKeyUp = this.handleKeyUp.bind(this);
    }

    /**
     * Start listening for input events
     */
    start(): void {
        if (this.isActive) return;

        window.addEventListener('keydown', this.boundKeyDown);
        window.addEventListener('keyup', this.boundKeyUp);
        this.isActive = true;
    }

    /**
     * Stop listening for input events
     */
    stop(): void {
        if (!this.isActive) return;

        window.removeEventListener('keydown', this.boundKeyDown);
        window.removeEventListener('keyup', this.boundKeyUp);
        this.isActive = false;
    }

    /**
     * Subscribe to input actions
     */
    subscribe(handler: InputHandler): () => void {
        this.handlers.add(handler);
        return () => this.handlers.delete(handler);
    }

    /**
     * Add or update binding
     */
    setBinding(key: string, action: InputActionType, customKey?: string): void {
        this.bindings.set(key, { key, action, customKey });
    }

    /**
     * Remove binding
     */
    removeBinding(key: string): void {
        this.bindings.delete(key);
    }

    /**
     * Get all current bindings
     */
    getBindings(): InputBinding[] {
        return Array.from(this.bindings.values());
    }

    /**
     * Handle keydown event
     */
    private handleKeyDown(e: KeyboardEvent): void {
        const binding = this.bindings.get(e.code);

        if (binding) {
            e.preventDefault();

            const action: InputAction = {
                type: binding.action,
                timestamp: performance.now(),
                customKey: binding.customKey,
            };

            this.emit(action);
        } else {
            // Emit as custom action for activity-specific handling
            const action: InputAction = {
                type: 'CUSTOM',
                timestamp: performance.now(),
                customKey: e.code,
            };
            this.emit(action);
        }
    }

    /**
     * Handle keyup event (for continuous inputs)
     */
    private handleKeyUp(e: KeyboardEvent): void {
        // Could emit RELEASE events if needed
    }

    /**
     * Emit action to all handlers
     */
    private emit(action: InputAction): void {
        for (const handler of this.handlers) {
            try {
                handler(action);
            } catch (error) {
                console.error('[InputMapper] Handler error:', error);
            }
        }
    }

    /**
     * Create activity-specific bindings from manifest
     */
    static fromActivityKeys(keys: string[]): InputMapper {
        const bindings: InputBinding[] = [
            ...DEFAULT_INPUT_BINDINGS,
        ];

        // Add any activity-specific keys as CUSTOM
        for (const key of keys) {
            if (!bindings.some(b => b.key === key)) {
                bindings.push({
                    key,
                    action: 'CUSTOM',
                    customKey: key,
                });
            }
        }

        return new InputMapper(bindings);
    }
}

export default InputMapper;
