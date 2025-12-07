import WindowControls from "#components/WindowControls"
import { techStack } from "#constants"
import WindowWrapper from "#hoc/WindowWrapper"
import { Check, Flag } from "lucide-react"

const Terminal = () => {
  return <>
    <div id="window-header">
        <WindowControls target="terminal" />
        <h2>Tech Stack</h2>
    </div>

    <div className="techstack">
        <p>
            <span className="font-bold">Saurojit.ghosh % </span>
            sudo find . tech-stack/sh
        </p>

        <div className="label">
            <p className="w-32">Category</p>
            <p>Technologies</p>
        </div>

        <ul className="content">
            {techStack.map(({ category, items }) => (
                <li key={category} className="flex items-center">
                    <Check className="check" size={20} />
                    <h3>{category}</h3>
                    <ul>
                        {items.map((item, idx) => (
                            <li key={idx}>
                                {/* {item} */}
                                {item} {idx < items.length - 1 ? "," : ""}
                            </li>
                        ))}
                    </ul>
                </li>
            ))}
        </ul>

        <div className="footnote">
            <p>
                <Check size={20} /> 5 of 5 stacks loaded successfully (100%)
            </p>

            <p className="text-black">
                <Flag size={15} fill="black" />
                Render time: 6ms
            </p>
        </div>
    </div>
  </>
}

const TerminalWindow = WindowWrapper(Terminal, 'terminal')

// HOC (Higher order component) - A component which takes another component as input and returns a modified version of the component
export default TerminalWindow