// import useWindowStore from "#store/window"
// import { useGSAP } from "@gsap/react"
// import { useLayoutEffect, useRef } from "react"
// import gsap from "gsap"
// import Draggable from "gsap/Draggable"

// const WindowWrapper = (Component, windowKey) => {
//     const Wrapped = (props) => {
//         const { focusWindow, windows } = useWindowStore()
//         const { isOpen, zIndex } = windows[windowKey]

//         const [isVisible, setIsVisible] = useState(isOpen);

//         const ref = useRef(null)

//         useGSAP(() => {
//             const el = ref.current

//             // OPEN ANIMATION
//             if(!el || !isOpen) return;

//             el.style.display = "block"

//             gsap.fromTo(
//                 el,
//                 {
//                     scale: 0.8,
//                     opacity: 0,
//                     y: 40
//                 },
//                 {
//                     scale: 1,
//                     opacity: 1,
//                     y: 0,
//                     duration: 0.5,
//                     ease: "power3.out"
//                 }
//             )
//         }
        
//         , [isOpen])

        

//         useGSAP(() => {
//             const el = ref.current
//             if(!el) return

//             const [instance] = Draggable.create(el, { onPress: () => focusWindow(windowKey)})

//             return () => instance.kill()
//         }, [])

//         useLayoutEffect(() => {
//             const el = ref.current
//             if(!el) return
//             el.style.display = isOpen ? "block" : "none"
//         }, [isOpen])
    
//         return (
//             <section 
//                 id={windowKey} 
//                 ref={ref} 
//                 style={{zIndex}}
//                 className="absolute"
//             >
//                 <Component { ...props }/>
//             </section>
//         )
//     }

//     Wrapped.displayName = `WindowWrapper(${Component.displayName || Component.name || "Component" })`

//     return Wrapped
// }

// export default WindowWrapper



import useWindowStore from "#store/window"
import { useGSAP } from "@gsap/react"
import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import Draggable from "gsap/Draggable"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"

gsap.registerPlugin(MotionPathPlugin)

const WindowWrapper = (Component, windowKey) => {
    const Wrapped = (props) => {
        const { focusWindow, windows, dockIcons } = useWindowStore()
        const { isOpen, isMinimized, zIndex } = windows[windowKey]

        const ref = useRef(null)
        const [isVisible, setIsVisible] = useState(isOpen)

        useGSAP(() => {
            const el = ref.current
            if (!el) return

            const dockEl = dockIcons[windowKey]

            // OPEN animation
            if (isOpen) {
                // focusWindow(windowKey)
                setIsVisible(true)

                // remove highlight from dock
                dockEl?.classList.remove("dock-minimized-glow")

                // 🔥 Reset leftover GSAP transforms (fixes wrong minimize position)
                gsap.set(el, { clearProps: "all" })
                el.getBoundingClientRect() // force reflow to stabilize position

                gsap.fromTo(el,
                    { scale: 0.8, opacity: 0, y: 40 },
                    {
                        scale: 1,
                        opacity: 1,
                        y: 0,
                        duration: 0.4,
                        ease: "power3.out"
                    }
                )
            }

            // MINIMIZE animation
            if (isMinimized &&  dockEl) {
                const winRect = el.getBoundingClientRect()
                const dockRect = dockEl.getBoundingClientRect()

                const dockX = dockRect.left + dockRect.width / 2
                const dockY = dockRect.top + dockRect.height / 2

                const startX = winRect.left + winRect.width / 2
                const startY = winRect.top + winRect.height / 2

                const dx = dockX - startX
                const dy = dockY - startY

                gsap.to(el, {
                    duration: 0.45,
                    ease: "power2.inOut",
                    opacity: 0,
                    scaleX: 0.1,
                    scaleY: 0.8,
                    motionPath: {
                        path: [
                            { x: 0, y: 0 },
                            { x: dx * 0.5, y: dy * 0.3 }, // curve
                            { x: dx, y: dy }
                        ],
                        curviness: 1.2
                    },
                    onComplete: () => {
                        setIsVisible(false)

                        // highlight dock icon
                        dockEl.classList.add("dock-minimized-glow")
                    }
                })
            }

            // CLOSE (no animation)
            if (!isOpen && !isMinimized) {
                setIsVisible(false)
            }

        }, [isOpen, isMinimized])

        // Draggable
        useGSAP(() => {
            const el = ref.current
            if (!el) return

            const [instance] = Draggable.create(el, {
                onPress: () => focusWindow(windowKey)
            })

            return () => instance.kill()
        }, [])

        useLayoutEffect(() => {
            const el = ref.current;
            if (!el) return;
        
            // apply zIndex inline (keeps style in sync)
            if (typeof zIndex !== "undefined") {
                el.style.zIndex = zIndex;
            }
        
            // move the element to the end of its parent so it is painted last (on top)
            // this resolves stacking context / rendering order issues
            const parent = el.parentElement;
            if (parent) {
                // appendOnly when this element is not already the last child
                if (parent.lastElementChild !== el) {
                    parent.appendChild(el);
                }
            }
        }, [zIndex, isOpen]);

        return (
            <section
                id={windowKey}
                ref={ref}
                style={{
                    display: isVisible ? "block" : "none",
                    zIndex
                }}
                className="absolute"
            >
                <Component {...props} />
            </section>
        )
    }

    Wrapped.displayName = `WindowWrapper(${Component.displayName || Component.name || "Component"})`

    return Wrapped
}

export default WindowWrapper
