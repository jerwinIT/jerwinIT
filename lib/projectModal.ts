/* Lets any component open the project modal. ProjectModal registers the
   real opener when it mounts. */

type Opener = (index: number, trigger: HTMLElement | null) => void;

let opener: Opener | null = null;

export function setProjectOpener(fn: Opener | null) {
  opener = fn;
}

export function openProject(index: number, trigger: HTMLElement | null) {
  opener?.(index, trigger);
}
