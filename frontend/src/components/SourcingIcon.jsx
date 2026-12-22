const paths = {
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1',
  open: 'M5 19 19 5M6 5h13v13',
  focus: 'M3 8V4h5M16 4h5v4M3 16v4h5M16 20h5v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  chevron: 'm9 5 7 7-7 7',
  close: 'M6 6l12 12M18 6 6 18',
  package: 'M12 2 2.5 7v10l9.5 5 9.5-5V7L12 2Zm0 10L2.5 7M12 12l9.5-5M12 12v10M7.5 4.5l9 5',
  receipt: 'M5 3h14v18l-3-2-4 2-4-2-3 2V3Zm4 5h6m-6 4h4',
  globe: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  check: 'm4 12 5 5L20 6',
  list: 'M9 5h10v16H5V5h4m0-2h6v4H9zM9 12h6m-6 4h4',
  send: 'M21 3 3 10l7 3 3 8 8-18Zm-11 10L21 3',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  sheet: 'M6 3h8l5 5v13H5V3h1Zm8 0v6h5M9 13h6m-6 4h4',
  shield: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8.5 11.5l2.5 2.6 4.7-5',
  truck:
    'M3 17H2V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M8 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  play: 'M7 4v16l13-8z',
  pause: 'M8 5v14M16 5v14',
  restart: 'M4 4v6h6M5 10a8 8 0 1 1 1 8',
  stamp: 'M16 9a4 4 0 1 0-8 0l1 5H5v4h14v-4h-4zM6 21h12',
  chart: 'M4 4v16h16m-12-4V9m5 7V5m5 11v-4',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
}

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
