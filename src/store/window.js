// import { INITIAL_Z_INDEX, WINDOW_CONFIG } from '#constants'
// import { create } from 'zustand'
// import { immer } from 'zustand/middleware/immer'

// const useWindowStore = create(immer((set) => ({
//     windows: WINDOW_CONFIG,
//     nextZIndex: INITIAL_Z_INDEX + 1,

//     openWindow: (windowKey, data = null) => set((state) => {
//         const win = state.windows[windowKey];
//         if(!win) return
//         win.isOpen = true;
//         win.zIndex = state.nextZIndex;
//         win.data = data ?? win.data;
//         win.isMinimized = false
//         state.nextZIndex++;
//     }),

//     closeWindow: (windowKey) => set((state) => {
//         const win = state.windows[windowKey];
//         if(!win) return
//         win.isOpen = false;
//         win.zIndex = INITIAL_Z_INDEX;
//         win.data = null;
//         win.isMinimized = false
//     }),

//     minimizeWindow: (windowKey) => set((state) => {
//         const win = state.windows[windowKey];
//         if(!win) return
//         win.isMinimized = true;
//         win.isOpen = false
//         win.zIndex = INITIAL_Z_INDEX;
//     }),

//     focusWindow: (windowKey) => set((state) => {
//         const win = state.windows[windowKey];
//         win.zIndex = state.nextZIndex++;
//     }),
// })))

// export default useWindowStore


import { INITIAL_Z_INDEX, WINDOW_CONFIG } from '#constants'
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

const useWindowStore = create(immer((set) => ({
    windows: WINDOW_CONFIG,
    nextZIndex: INITIAL_Z_INDEX + 1,

    // 🔥 stores DOM refs for dock icons
    dockIcons: {},

    registerDockIcon: (id, el) => set((state) => {
        state.dockIcons[id] = el
    }),

    // openWindow: (windowKey, data = null) => set((state) => {
    //     const win = state.windows[windowKey];
    //     if (!win) return

    //     win.isOpen = true
    //     win.isMinimized = false
    //     win.zIndex = state.nextZIndex
    //     win.data = data ?? win.data

    //     state.nextZIndex++
    // }),
    openWindow: (windowKey, data = null) => set((state) => {
        const win = state.windows[windowKey];
        if (!win) return;
    
        win.isOpen = true;
        win.isMinimized = false;
        win.data = data ?? win.data;
    
        // increment first, then assign so this window definitely becomes top-most
        state.nextZIndex = (state.nextZIndex || 0) + 1;
        win.zIndex = state.nextZIndex;
    }),

    closeWindow: (windowKey) => set((state) => {
        const win = state.windows[windowKey];
        if (!win) return

        win.isOpen = false
        win.isMinimized = false
        win.data = null
        win.zIndex = INITIAL_Z_INDEX
    }),

    minimizeWindow: (windowKey) => set((state) => {
        const win = state.windows[windowKey];
        if (!win) return

        win.isMinimized = true
        win.isOpen = false
        win.zIndex = INITIAL_Z_INDEX
    }),

    // focusWindow: (windowKey) => set((state) => {
    //     const win = state.windows[windowKey]
    //     win.zIndex = state.nextZIndex++
    // })
    focusWindow: (windowKey) => set((state) => {
        const win = state.windows[windowKey];
        if (!win) return;
    
        // same pre-increment logic for focus
        state.nextZIndex = (state.nextZIndex || 0) + 1;
        win.zIndex = state.nextZIndex;
    
        // if it's minimized, opening it visually when focused is fine:
        win.isMinimized = false;
        win.isOpen = true;
    }),
})))

export default useWindowStore
