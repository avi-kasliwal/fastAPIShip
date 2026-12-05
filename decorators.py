def custom_fence(fence: str = "+"):
    def add_fence(func):
        def wrapper():
            print(fence * 12)
            func()
            print(fence * 12)

        return wrapper

    return add_fence



@custom_fence("-")
def log():
    print("Avi Kasliwal")


log()