// import { dockApps } from "#constants"
// import { useGSAP } from "@gsap/react"
// import { useRef } from "react"
// import { Tooltip } from "react-tooltip"
// import gsap from "gsap"
// import useWindowStore from "#store/window"

// const Dock = () => {
//     const { openWindow, closeWindow, windows} = useWindowStore()
//     const dockRef = useRef(null) 

//     useGSAP(() => {
//         const dock = dockRef.current
//         if(!dock) return

//         const icons = dock.querySelectorAll(".dock-icon")

//         const animateIcons = (mouseX) => {
//             const { left } = dock.getBoundingClientRect()

//             icons.forEach((icon) => {
//                 const { left: iconLeft, width } = icon.getBoundingClientRect()
//                 const center = iconLeft - left + width / 2
//                 const distance = Math.abs(mouseX - center)

//                 const intensity = Math.exp(-(distance ** 2.5) / 20000)

//                 gsap.to(icon, {
//                     scale: 1 + 0.25 * intensity,
//                     y: -15 * intensity,
//                     duration: 0.2,
//                     ease: "power1.out"
//                 })
//             })
//         }

//         const handleMouseMove = (e) => {
//             const { left } = dock.getBoundingClientRect()

//             animateIcons(e.clientX - left)
//         }

//         const resetIcons = () => icons.forEach((icon) => gsap.to(icon,
//             {
//                 scale: 1,
//                 y: 0,
//                 duration: 0.3,
//                 ease: "power1.out"
//             }
//         ))

//         dock.addEventListener("mousemove", handleMouseMove)
//         dock.addEventListener("mouseleave", resetIcons)

//         return () => {
//             dock.removeEventListener("mousemove", handleMouseMove)
//             dock.removeEventListener("mouseleave", resetIcons)
//         }
//     }, [])

    

//     const toggleApp = (app) => {
//         if(!app.canOpen) return;

//         const window = windows[app.id]

//         if(!window) {
//             console.error(`Window not found for app ${app.id}`)
//             return
//         }

//         if(window.isOpen) {
//             closeWindow(app.id)
//         } else {
//             openWindow(app.id)
//         }

//         console.log(windows)
//     }

//     return (
//         <section id="dock">
//             <div ref={dockRef} className="dock-container">
//                 {dockApps.map(({id, name, icon, canOpen }) => (
//                     <div key={id} className="relative flex justify-center">
//                         <button 
//                             type="button" 
//                             className="dock-icon" 
//                             aria-label={name}
//                             data-tooltip-id="dock-tooltip"
//                             data-tooltip-content={name}
//                             data-tooltip-dela-show={150}
//                             disabled={!canOpen}
//                             onClick={() => toggleApp({ id, canOpen })}
//                         >
//                             <img 
//                                 src={`/images/${icon}`}
//                                 alt={name}
//                                 loading="lazy"
//                                 className={canOpen ? "": "opacity-60"}
//                             />
//                         </button>
//                     </div>
//                 ))}

//                 <Tooltip 
//                     id="dock-tooltip"
//                     place="top"
//                     className="tooltip"
//                 />
//             </div>
//         </section>
//     )
// }

// export default Dock

import { dockApps } from "#constants"
import { useGSAP } from "@gsap/react"
import { useRef, useEffect } from "react"
import { Tooltip } from "react-tooltip"
import gsap from "gsap"
import useWindowStore from "#store/window"

const Dock = () => {
    const { openWindow, closeWindow, windows, registerDockIcon, focusWindow } = useWindowStore()
    const dockRef = useRef(null)

    // 🟦 ICON MAGNIFY EFFECT (unchanged)
    useGSAP(() => {
        const dock = dockRef.current
        if (!dock) return

        const icons = dock.querySelectorAll(".dock-icon")

        const animateIcons = (mouseX) => {
            const { left } = dock.getBoundingClientRect()

            icons.forEach((icon) => {
                const { left: iconLeft, width } = icon.getBoundingClientRect()
                const center = iconLeft - left + width / 2
                const distance = Math.abs(mouseX - center)

                const intensity = Math.exp(-(distance ** 2.5) / 20000)

                gsap.to(icon, {
                    scale: 1 + 0.25 * intensity,
                    y: -15 * intensity,
                    duration: 0.2,
                    ease: "power1.out"
                })
            })
        }

        const handleMouseMove = (e) => {
            const { left } = dock.getBoundingClientRect()
            animateIcons(e.clientX - left)
        }

        const resetIcons = () =>
            icons.forEach((icon) =>
                gsap.to(icon, {
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    ease: "power1.out"
                })
            )

        dock.addEventListener("mousemove", handleMouseMove)
        dock.addEventListener("mouseleave", resetIcons)

        return () => {
            dock.removeEventListener("mousemove", handleMouseMove)
            dock.removeEventListener("mouseleave", resetIcons)
        }
    }, [])



    // 🟦 BOUNCE ANIMATION ON OPEN
    const bounce = (el) => {
        if (!el) return

        gsap.fromTo(
            el,
            { y: 0 },
            {
                y: -20,
                duration: 0.22,
                ease: "power2.out",
                yoyo: true,
                repeat: 1
            }
        )
    }



    // 🟦 CLICK HANDLER
    const toggleApp = (app) => {
        if (!app.canOpen) return

        const win = windows[app.id]
        if (!win) {
            console.error(`Window not found for app ${app.id}`)
            return
        }

        const iconEl = document.getElementById(`dock-icon-${app.id}`)

        // ===============================
        // CASE 1 — Window is CLOSED
        // ===============================
        if (!win.isOpen && !win.isMinimized) {
            openWindow(app.id);       // make visible + set zIndex
            focusWindow(app.id);      // bring to front
            bounce(iconEl);           // dock bounce
            return;
        }

        // ===============================
        // CASE 2 — Window is MINIMIZED
        // ===============================
        if (!window.hasDockIcon && win.isMinimized) {
            openWindow(app.id);       // restore
            focusWindow(app.id);      // bring to front
            return;
        }

        // ===============================
        // CASE 3 — Window is OPEN → minimize it
        // ===============================
        if (win.isOpen) {
            closeWindow(app.id);
        }
    }



    return (
        <section id="dock">
            <div ref={dockRef} className="dock-container">
                {dockApps.map(({ id, name, icon, canOpen }) => {
                    const isMinimized = windows[id]?.isMinimized
                    const iconRef = useRef(null)

                    // 🟦 REGISTER DOCK ICON ONLY ONCE (fixes infinite loop)
                    useEffect(() => {
                        if (iconRef.current) {
                            registerDockIcon(id, iconRef.current)
                        }
                    }, [])

                    return (
                        <div key={id} className="relative flex justify-center">
                            <button
                                id={`dock-icon-${id}`}
                                ref={iconRef}
                                type="button"
                                className={`dock-icon ${isMinimized ? "dock-minimized-glow" : ""}`}
                                aria-label={name}
                                data-tooltip-id="dock-tooltip"
                                data-tooltip-content={name}
                                disabled={!canOpen}
                                onClick={() => toggleApp({ id, canOpen })}
                            >
                                <img
                                    src={`/images/${icon}`}
                                    alt={name}
                                    loading="lazy"
                                    className={canOpen ? "" : "opacity-60"}
                                />
                            </button>
                        </div>
                    )
                })}

                <Tooltip id="dock-tooltip" place="top" className="tooltip" />
            </div>
        </section>
    )
}

export default Dock
