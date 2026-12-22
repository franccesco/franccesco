This is what the first version of this post, back in 2020, could tell you about a website that was perfectly fine:

```
ERROR: Destination unreachable for url: https://httpstat.us/
```

That post had a tiny site monitor as its example, and the code I printed was missing two imports lol. Add back `import logging` so it can start, and it still has no `import requests`. So the script never even knocks on the door. Python raises a `NameError`, my `except Exception` catches it, and the log blames the website.

So here's logging again, told in its own five levels. Each one gets a section and a piece of the monitor.

## DEBUG: print() works until you look away

We all reach for `print()` when chasing a bug, and it's fine while you're watching. However, leave a script running overnight and all you have in the morning is a wall of text, with no times and no idea which line mattered.

The `logging` module gives every message a level, and you decide how low you want to go. You don't have to throw `print()` away. The Python docs have [a nice table on when to use each one](https://docs.python.org/3/howto/logging.html#when-to-use-logging), and the normal output of a command line tool is still a job for `print()`.

| Level    | Number | In our monitor                 |
|----------|--------|--------------------------------|
| DEBUG    | 10     | how long a site took to answer |
| INFO     | 20     | every request, every OK        |
| WARNING  | 30     | a site answered with an error  |
| ERROR    | 40     | a site didn't answer at all    |
| CRITICAL | 50     | the monitor itself stopped     |

The default level is `WARNING`. That's why your first `logging.info('Hello')` prints nothing. It's not broken, you just haven't asked for that much detail.

> Use `print()` for what someone asked to see, and logging for what you'll want to check later.

## INFO: give your script its own logger

Calling `logging.info()` directly uses the root logger, which is shared by everything in your program. Make your own instead. The docs suggest [naming it `__name__`](https://docs.python.org/3/howto/logging.html#advanced-logging-tutorial), so every module gets its own and you can turn each one up or down.

```python
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

logger.info("Reading file: %s", domains_file)
```

See that `%s`? It's not an f-string on purpose. Logging only [puts the text together](https://docs.python.org/3/howto/logging.html#optimization) if the line is actually going to be written.

> Don't delete your log lines when things calm down. Raise the level and they go quiet.

## WARNING: two places, two volumes

I want everything in a file and only the bad news in my terminal. Think of a busy group chat: you can scroll back through all of it, but your phone only buzzes when someone tags you.

In logging that's two handlers (a handler is where the lines go), each with its own level. A formatter says what every line looks like.

```python
log_format = logging.Formatter("%(asctime)s - %(levelname)s: %(message)s")

file_handler = logging.FileHandler("status.log")
file_handler.setLevel(logging.INFO)

terminal_handler = logging.StreamHandler()
terminal_handler.setLevel(logging.WARNING)

for handler in (file_handler, terminal_handler):
    handler.setFormatter(log_format)
    logger.addHandler(handler)
```

One catch: the logger's level is checked first. If the logger is set to `WARNING`, your file never sees the `INFO` lines, no matter what the file handler says.

<figure data-viz="levels"><figcaption>A line has to get past the logger before any handler can write it.</figcaption></figure>

> Set the logger as low as your chattiest handler, then filter on each handler.

## ERROR: don't cry wolf

Here's what I had in 2020:

```python
try:
    req = requests.get(url)
except Exception as e:
    logger.error(f"Destination unreachable for url: {url}")
    exit(1)
```

`except Exception` catches pretty much everything, including my typos and missing imports, and then explains all of them the same way. Catch only what you can explain:

```python
try:
    response = requests.get(url, timeout=5)
except requests.RequestException as err:
    logger.error("Destination unreachable for url: %s (%s)", url, type(err).__name__)
    return
```

Now a dead site says `ConnectionError` or `Timeout`, and a `NameError` fails loudly with its real name. About that `timeout=5`: without it `requests` can hang forever, and [the docs say](https://requests.readthedocs.io/en/latest/user/quickstart/#timeouts) nearly all production code should set it.

> Catch the errors you understand and let the rest be loud.

## CRITICAL: the monitor that stops monitoring

Did you spot the `exit(1)` up there? The first site that didn't answer ended the whole run. It only looked fine in my 2020 recording because the broken URL was the last one on the list.

A monitor should write it down and move on to the next door. Save `CRITICAL` for when the monitor itself dies, and put the reason on the same line:

```python
try:
    main(argv[1], logger)
except Exception as err:
    logger.critical("The monitor stopped: %s", err, exc_info=True)
    raise SystemExit(1)
```

`exc_info=True` saves the full traceback in `status.log`, so if it dies at 3 in the morning you don't have to guess. (Inside an `except`, [`logger.exception()`](https://docs.python.org/3/library/logging.html#logging.Logger.exception) does the same at the `ERROR` level.)

> One failed check shouldn't stop the rest of them.

## The whole thing

Install `requests` with `pip install requests` and put your URLs in `domains.txt`:

```
https://httpbin.org/status/200
https://httpbin.org/status/500
https://localhost/
https://httpbin.org/status/400
```

Then save this as `site_monitor.py`:

```python
import logging
from sys import argv

import requests


def build_logger() -> logging.Logger:
    """One logger, two places to write to."""
    logger = logging.getLogger(__name__)
    logger.setLevel(logging.INFO)

    log_format = logging.Formatter("%(asctime)s - %(levelname)s: %(message)s")

    file_handler = logging.FileHandler("status.log")
    file_handler.setLevel(logging.INFO)

    terminal_handler = logging.StreamHandler()
    terminal_handler.setLevel(logging.WARNING)

    for handler in (file_handler, terminal_handler):
        handler.setFormatter(log_format)
        logger.addHandler(handler)

    return logger


def check(url: str, logger: logging.Logger) -> None:
    """Knock on one door and write down what happened."""
    logger.info("Sending get request to: %s", url)
    try:
        response = requests.get(url, timeout=5)
    except requests.RequestException as err:
        logger.error("Destination unreachable for url: %s (%s)", url, type(err).__name__)
        return

    logger.debug("%s answered in %.2fs", url, response.elapsed.total_seconds())
    if response.ok:
        logger.info("Status OK for url: %s", url)
    else:
        logger.warning("Received status code: %s for url: %s", response.status_code, url)


def main(domains_file: str, logger: logging.Logger) -> None:
    logger.info("Reading file: %s", domains_file)
    with open(domains_file) as file:
        for url in file.read().splitlines():
            check(url, logger)


if __name__ == "__main__":
    logger = build_logger()
    try:
        main(argv[1], logger)
    except Exception as err:
        logger.critical("The monitor stopped: %s", err, exc_info=True)
        raise SystemExit(1)
```

Run it with `python site_monitor.py domains.txt`. Your terminal only gets the bad news, and notice how it keeps going after the dead one:

```
2026-12-21 23:59:01,412 - WARNING: Received status code: 500 for url: https://httpbin.org/status/500
2026-12-21 23:59:01,415 - ERROR: Destination unreachable for url: https://localhost/ (ConnectionError)
2026-12-21 23:59:01,903 - WARNING: Received status code: 400 for url: https://httpbin.org/status/400
```

Here's my terminal from 2020 running the first version, with `tail -f` following `status.log` underneath. It's still a great way to watch a log fill up. (The URLs are different because I moved the test site to httpbin.org.)

<video src="/assets/images/logging/logging_tail.webm" autoplay loop controls muted playsinline></video>

## Your logs have a new reader

When I first wrote this, the one reading your logs was you. Now there's a good chance an AI agent reads them too. Nicholas Carlini at Anthropic had [a team of Claudes build a C compiler](https://www.anthropic.com/engineering/building-c-compiler), and part of what he learned was about output: print just a few lines, put the details in a file, and when something fails write `ERROR` on the same line as the reason so `grep` can find it.

That's pretty much what we just built:

```bash
grep -E "ERROR|CRITICAL" status.log
```

## Conclusion and recommendations

1. Make your own logger and name it `__name__`.
2. Send everything to a file and only the bad news to your terminal.
3. Catch specific exceptions, and always set a timeout.
4. Keep going after a failed check, and log the crash that stops you.
5. Put what happened, and what it happened to, on the same line.

I strongly recommend trying it on a script you already have. Swap the `print()` calls, run it, and read the file tomorrow. That's it! Feel free to reach out if you have any doubts.

## Further reading

* [Logging HOWTO](https://docs.python.org/3/howto/logging.html)
* [Logging Cookbook](https://docs.python.org/3/howto/logging-cookbook.html)
* [Requests: timeouts](https://requests.readthedocs.io/en/latest/user/quickstart/#timeouts)
* [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/engineering/building-c-compiler)
* [The sample repository from the first version](https://github.com/franccesco/status_monitor_example)

_I first published this in June 2020 as "Python Logging Basics" and rewrote it in December 2026._
